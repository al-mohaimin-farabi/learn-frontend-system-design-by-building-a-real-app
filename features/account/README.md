# account

## What it owns

Who the visitor is. In the browser: the login form, the "Log in" or "Sam · Log out" menu in the header, the change-email form, and a small store that knows the current user and the CSRF token. On the server: the fake login system (`auth.ts`: one practice user, sessions kept in memory, an HttpOnly session cookie) and the forged-request check (`csrf.ts`). Auth and CSRF live in one feature because a CSRF token belongs to a session.

## Public API

`index.ts` (safe in the browser):

| Export                         | What it is                                                      |
| ------------------------------ | --------------------------------------------------------------- |
| `LoginForm`, `EmailForm`       | The two forms                                                   |
| `AccountMenu`                  | The header menu                                                 |
| `useSessionStore`, `csrfHeaders` | Who is logged in, and the header that proves a request is ours |

`server.ts` (route handlers and Server Components only; it uses cookies and secrets):

| Export                                                         | What it is                                       |
| -------------------------------------------------------------- | ------------------------------------------------ |
| `checkLogin`, `startSession`, `endSession`                     | Log in and out                                   |
| `getSession`, `getCurrentUser`                                 | Who is logged in for this request                |
| `changeEmail`                                                  | Saves a new address                              |
| `rejectForgedRequest`                                          | Call first in every route that changes something |

## Must not import

- Any other feature. Others depend on it (reviews does), so it must stay at the bottom.
- `server.ts` must never be imported by a Client Component.

## How to test it by hand

1. Open `/en/login` and log in with `sam@cartwheel.test` and `cartwheel123`. The header shows "Sam" and "Log out".
2. In DevTools, open Application, Cookies: `cartwheel_session` is `HttpOnly`, so scripts cannot read it.
3. Open `/en/account` and change the email. It is saved.
4. While logged in, open `attacks/csrf-form.html` in the same browser and press its button. The request is refused with 403.
5. Try a wrong password. The message does not say whether the email or the password was wrong.
6. Press "Log out". The header goes back to "Log in", and `/en/account` shows a link to log in instead of the form.
