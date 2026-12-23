# Internationalization in the MajoLabs fork

The application defaults to Brazilian Portuguese (pt-BR), with English available from the login and settings screens.
The first implementation stores the preference in browser local storage, not in the account, so it is device-specific.
The typed dictionaries in `web/src/i18n/messages.ts` share a key set.
Use `useLocale().t(key)` for presentation strings and keep domain identifiers and user-generated text unchanged.
No additional dependencies are required.

## Current scope

- Login including local validation and status-based API error messages.
- Language selector, main navigation and top-level settings.
- Existing English tests and an additional Portuguese login test.

## Remaining work before release

- Initial setup, Today, plant management, care, journal, photos, settings subpanels and accessibility labels.
- Locale-aware date/time/number formatting, pluralization, notification payloads and server-generated messages.
- Account-level language persistence for server notifications, with a versioned migration and contract-first generation if required.
- Validate both languages, full CI, security review and upgrade / backup / restore smoke tests.
- Do not merge or deploy until these gates pass.

Use `make lint test` and `make e2e` before release.
