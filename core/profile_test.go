package core

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestProfile(t *testing.T) {
	env := newTestEnv(t)
	valid := profileRequest{
		FirstName: " Ion ",
		LastName:  "Rusu",
		Email:     "ion.rusu@apacanal.md",
		Phone:     "+373 69 123 456",
		Language:  "ru",
	}

	t.Run("a new user has an empty profile", func(t *testing.T) {
		login, _, _ := env.member(t)
		rec := env.do(t, http.MethodGet, "/api/v1/auth/me", nil, env.login(t, login, testPassword))
		require.Equal(t, http.StatusOK, rec.Code)
		assert.JSONEq(t,
			`{"first_name":null,"last_name":null,"email":null,"phone":null,"complete":false}`,
			profileJSON(t, rec.Body.Bytes()))
	})

	t.Run("a saved profile is complete and stays", func(t *testing.T) {
		login, _, _ := env.member(t)
		token := env.login(t, login, testPassword)
		rec := env.do(t, http.MethodPut, "/api/v1/auth/profile", valid, token)
		require.Equal(t, http.StatusOK, rec.Code, rec.Body.String())

		want := `{"first_name":"Ion","last_name":"Rusu","email":"ion.rusu@apacanal.md",` +
			`"phone":"+37369123456","complete":true}`
		assert.JSONEq(t, want, profileJSON(t, rec.Body.Bytes()))

		me := env.do(t, http.MethodGet, "/api/v1/auth/me", nil, token)
		assert.JSONEq(t, want, profileJSON(t, me.Body.Bytes()))
		var body meResponse
		require.NoError(t, json.Unmarshal(me.Body.Bytes(), &body))
		assert.Equal(t, "ru", body.Language)
	})

	t.Run("the profile rules", func(t *testing.T) {
		login, _, _ := env.member(t)
		token := env.login(t, login, testPassword)
		cases := map[string]func(*profileRequest){
			"first_name_required": func(r *profileRequest) { r.FirstName = "  " },
			"last_name_required":  func(r *profileRequest) { r.LastName = "" },
			"email_invalid":       func(r *profileRequest) { r.Email = "ion@md" },
			"phone_invalid":       func(r *profileRequest) { r.Phone = "+373 69 123 45" },
			"language_invalid":    func(r *profileRequest) { r.Language = "en" },
		}
		for code, change := range cases {
			in := valid
			change(&in)
			rec := env.do(t, http.MethodPut, "/api/v1/auth/profile", in, token)
			assert.Equal(t, http.StatusBadRequest, rec.Code, code)
			assert.Equal(t, code, errorCode(t, rec))
		}
	})

	t.Run("an admin has no profile route", func(t *testing.T) {
		rec := env.do(t, http.MethodPut, "/api/v1/auth/profile", valid, env.login(t, env.adminUser(t), testPassword))
		assert.Equal(t, http.StatusForbidden, rec.Code)
	})
}

// profileJSON returns the profile object of a me answer.
func profileJSON(t *testing.T, body []byte) string {
	t.Helper()
	var me struct {
		Profile json.RawMessage `json:"profile"`
	}
	require.NoError(t, json.Unmarshal(body, &me), string(body))
	return string(me.Profile)
}
