package core

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strconv"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/waneock/app-lora/pkg/appconf"
	"github.com/waneock/app-lora/pkg/httpkit"
)

func TestGuardMember(t *testing.T) {
	env := newTestEnv(t)
	env.mux.Handle("GET /api/v1/test/member", env.guard().Member(func(w http.ResponseWriter, req *http.Request) error {
		c, ok := CallerFrom(req.Context())
		if !ok {
			return errors.New("no caller in the context")
		}
		httpkit.JSON(w, http.StatusOK, c)
		return nil
	}))

	t.Run("a member gets its organization", func(t *testing.T) {
		login, userID, orgID := env.member(t)
		rec := env.do(t, http.MethodGet, "/api/v1/test/member", nil, env.login(t, login, testPassword))
		require.Equal(t, http.StatusOK, rec.Code, rec.Body.String())
		assert.JSONEq(t,
			`{"UserID":`+itoa(userID)+`,"OrganizationID":`+itoa(orgID)+`,"IsAdmin":false}`,
			rec.Body.String())
	})

	t.Run("an admin is not a member", func(t *testing.T) {
		rec := env.do(t, http.MethodGet, "/api/v1/test/member", nil, env.login(t, env.adminUser(t), testPassword))
		assert.Equal(t, http.StatusForbidden, rec.Code)
		assert.Equal(t, "forbidden", errorCode(t, rec))
	})

	t.Run("no session", func(t *testing.T) {
		rec := env.do(t, http.MethodGet, "/api/v1/test/member", nil, "")
		assert.Equal(t, http.StatusUnauthorized, rec.Code)
	})

	t.Run("outside a guard handler", func(t *testing.T) {
		_, ok := CallerFrom(t.Context())
		assert.False(t, ok)
	})
}

func TestGuardAdminReader(t *testing.T) {
	env := newTestEnv(t)
	handler := env.guard().Member(func(w http.ResponseWriter, req *http.Request) error {
		c, ok := CallerFrom(req.Context())
		if !ok {
			return errors.New("no caller in the context")
		}
		httpkit.JSON(w, http.StatusOK, c)
		return nil
	})
	env.mux.Handle("GET /api/v1/test/member", handler)
	env.mux.Handle("POST /api/v1/test/member", handler)

	_, _, orgID := env.member(t)
	adminToken := env.login(t, env.adminUser(t), testPassword)
	header := map[string]string{viewOrganizationHeader: itoa(orgID)}

	t.Run("an admin reads the named organization", func(t *testing.T) {
		rec := env.doWith(t, http.MethodGet, "/api/v1/test/member", nil, adminToken, header)
		require.Equal(t, http.StatusOK, rec.Code, rec.Body.String())
		var c Caller
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &c))
		assert.Equal(t, orgID, c.OrganizationID)
		assert.True(t, c.IsAdmin)
	})

	t.Run("an admin changes nothing", func(t *testing.T) {
		rec := env.doWith(t, http.MethodPost, "/api/v1/test/member", nil, adminToken, header)
		assert.Equal(t, http.StatusForbidden, rec.Code)
		assert.Equal(t, "admin_read_only", errorCode(t, rec))
	})

	t.Run("an unknown organization", func(t *testing.T) {
		for _, value := range []string{"0", "x", "999999999"} {
			rec := env.doWith(t, http.MethodGet, "/api/v1/test/member", nil, adminToken,
				map[string]string{viewOrganizationHeader: value})
			assert.Equal(t, http.StatusNotFound, rec.Code, value)
		}
	})

	t.Run("a member cannot read another organization", func(t *testing.T) {
		login, _, ownOrgID := env.member(t)
		rec := env.doWith(t, http.MethodGet, "/api/v1/test/member", nil, env.login(t, login, testPassword), header)
		require.Equal(t, http.StatusOK, rec.Code, rec.Body.String())
		var c Caller
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &c))
		assert.Equal(t, ownOrgID, c.OrganizationID, "the header of a member is ignored")
	})
}

func itoa(n int64) string { return strconv.FormatInt(n, 10) }

func TestGuardAdmin(t *testing.T) {
	env := newTestEnv(t)
	env.mux.Handle("GET /api/v1/test/admin", env.guard().Admin(func(w http.ResponseWriter, _ *http.Request) error {
		httpkit.NoContent(w)
		return nil
	}))

	admin := env.do(t, http.MethodGet, "/api/v1/test/admin", nil, env.login(t, env.adminUser(t), testPassword))
	assert.Equal(t, http.StatusNoContent, admin.Code)

	login, _, _ := env.member(t)
	member := env.do(t, http.MethodGet, "/api/v1/test/admin", nil, env.login(t, login, testPassword))
	assert.Equal(t, http.StatusForbidden, member.Code)
}

func TestGuardRefusesCrossSiteWrites(t *testing.T) {
	env := newTestEnv(t)
	login, _, _ := env.member(t)
	token := env.login(t, login, testPassword)
	handler := env.guard().Member(func(w http.ResponseWriter, _ *http.Request) error {
		httpkit.NoContent(w)
		return nil
	})
	env.mux.Handle("GET /api/v1/test/site", handler)
	env.mux.Handle("POST /api/v1/test/site", handler)

	cases := []struct {
		name    string
		method  string
		headers map[string]string
		want    int
	}{
		{"a page of the app", http.MethodPost, map[string]string{"Sec-Fetch-Site": "same-origin"}, http.StatusNoContent},
		{"a typed request", http.MethodPost, map[string]string{"Sec-Fetch-Site": "none"}, http.StatusNoContent},
		{"another site", http.MethodPost, map[string]string{"Sec-Fetch-Site": "cross-site"}, http.StatusForbidden},
		{"a sibling subdomain", http.MethodPost, map[string]string{"Sec-Fetch-Site": "same-site"}, http.StatusForbidden},
		{"an old browser on the site", http.MethodPost, map[string]string{"Origin": "https://lora.test"}, http.StatusNoContent},
		{"the site with its default port", http.MethodPost, map[string]string{"Origin": "https://LORA.test:443"}, http.StatusNoContent},
		{"a sandboxed page", http.MethodPost, map[string]string{"Origin": "null"}, http.StatusForbidden},
		{"an old browser on another site", http.MethodPost, map[string]string{"Origin": "https://evil.test"}, http.StatusForbidden},
		{"no browser", http.MethodPost, nil, http.StatusNoContent},
		{"a read from another site", http.MethodGet, map[string]string{"Sec-Fetch-Site": "cross-site"}, http.StatusNoContent},
	}
	for _, tc := range cases {
		rec := env.doWith(t, tc.method, "/api/v1/test/site", nil, token, tc.headers)
		assert.Equal(t, tc.want, rec.Code, tc.name)
		if tc.want == http.StatusForbidden {
			assert.Equal(t, "cross_site_request", errorCode(t, rec), tc.name)
		}
	}

	t.Run("a public route too", func(t *testing.T) {
		rec := env.doWith(t, http.MethodPost, "/api/v1/auth/login", loginRequest{Login: login, Password: testPassword},
			"", map[string]string{"Sec-Fetch-Site": "cross-site"})
		assert.Equal(t, http.StatusForbidden, rec.Code)
	})
}

func TestNewGuardNeedsSiteURL(t *testing.T) {
	conf, err := appconf.Parse([]byte("pg:\n  dsn: unused\n"))
	require.NoError(t, err)
	_, err = newGuard(nil, conf, slog.New(slog.NewTextHandler(io.Discard, nil)))
	require.ErrorContains(t, err, "site.url")
}
