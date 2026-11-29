# core

Organizations, users, the admin, logins, and sessions. `CONTEXT.md` defines the terms.

| File                      | Content                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| `module.go`               | `Module`: provides the services and handlers and binds the routes.   |
| `auth_service.go`         | Login, session resolve and extension, logout, password change.       |
| `admin_service.go`        | Organizations and their users, as the admin manages them; `CreateAdmin`. |
| `guard.go`                | `Guard`: the session cookie, the access levels, `Member`, `CallerFrom`. |
| `auth_handler.go`         | `/api/v1/auth/*`: login, logout, me, password, profile.              |
| `profile.go`              | The profile rules and the profile change.                            |
| `admin_handler.go`        | `/api/v1/admin/*`: list, create, deactivate, reactivate, reset password. |
| `passwords.go`            | bcrypt, the password rules, temporary passwords, the login rule.     |
| `errors.go`               | The rule errors and their HTTP status.                               |
| `*_repo.go`               | The SQL of the `organizations`, `users`, and `sessions` tables.      |

## Sessions

- A login makes a random 32-byte token. The cookie `lora_session` holds the token. The
  `sessions` table holds only its SHA-256, so a database read gives no usable token.
- The cookie is `HttpOnly` and `SameSite=Lax`. It is `Secure` when `site.url` starts with
  `https://`.
- A session lives for `auth.session_ttl` after its last use. A request moves the expiry only
  when it moves by one hour or more, so a busy session writes at most once an hour. The
  middleware then sends the cookie again with a new `Max-Age`.
- A deactivation, a password reset, and a password change end sessions by deleting their rows.
  A deleted row makes the next request answer 401.

## Access levels

`Guard.wrap` takes one level for each route. Another context uses `Guard.Member` and reads
the user with `CallerFrom`.

- `accessPublic`: no session.
- `accessTemporary`: a session, also with a temporary password. Only `me`, `password`, and
  `logout` use it.
- `accessUser`: a session with a password the user chose.
- `accessMember`: as `accessUser`, and the user is a member of an organization. An admin gets
  403 `forbidden`, except as a reader (see below).
- An admin who sends the `X-Organization-Id` header passes an `accessMember` route as a reader
  of that organization. Only `GET` and `HEAD` pass; another method gets 403 `admin_read_only`.
  An unknown organization gets 404 `not_found`. `CallerFrom` then gives that organization and
  `IsAdmin` true. The guard ignores the header of a member.
- `accessAdmin`: as `accessUser`, and the user is an admin.

## Cross-site writes

`Guard.wrap` refuses a write (any method but `GET`, `HEAD`, `OPTIONS`) that a browser sends from
another site, with 403 `cross_site_request`. This is a CSRF defense next to the `SameSite=Lax`
cookie: a sibling subdomain is the same site for the cookie, but not the same origin.

- A browser that sets `Sec-Fetch-Site` must send `same-origin`, or `none` for a request the user
  typed.
- A browser without `Sec-Fetch-Site` must send the `Origin` of `site.url`. Both origins are
  compared in the form of `httpkit.Origin`: lower case, with no default port. `Origin: null`
  is refused.
- A request with neither header is not from a browser page, so it passes.
- The ingest routes do not use the guard: a network server is not a browser.
- The serve command does not start without `site.url`, because this check needs it.

## Login rules

- A login is stored in lower case. A login request ignores case and outer spaces.
- An unknown login and a wrong password give the same answer and take the same time.
- After `auth.lockout_attempts` failed logins in a row, the login is locked for
  `auth.lockout_duration`. A locked login answers `login_locked` before the password check.
- A member of a deactivated organization gets `organization_deactivated` only after a right
  password.

## Errors

A service returns a `ruleError`. A handler returns it; `wrap` maps it to its status in
`ruleStatus` and writes `{"code", "message"}`. The frontend matches on `code`.

## Tests

The tests use the test database through `pkg/pgtest`. Every test task runs them. Run
`task up` and `task test:setup` first. To run `go test` directly, set `LORA_CONFIG` to the
absolute path of `config/test.yml`; without it, the tests skip.
