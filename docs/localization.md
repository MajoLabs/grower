# Internationalization in the MajoLabs fork

The application defaults to Brazilian Portuguese (pt-BR), with English available from the login and settings screens.
The first implementation stores the preference in browser local storage, not in the account, so it is device-specific.
The typed dictionaries in `web/src/i18n/messages.ts` share a key set.
Use `useLocale().t(key)` for presentation strings and keep domain identifiers and user-generated text unchanged.
No additional dependencies are required.

## Current scope

- Login including local validation and status-based API error messages.
- Language selector, main navigation and top-level settings.
- Initial setup, Today, plant list and archive, add-plant entry sheet, common loading/error states and basic task actions (including snooze).
- Locale-aware Today headings, relative dates and named message parameters; existing English tests and Portuguese regression tests.

## Remaining work before release

- Remaining plant forms and details, care editing and history, soil checks, check-ins, journal, photos, settings subpanels, vacation card, toasts and accessibility labels.
- Extend locale-aware date/time/number formatting and pluralization to remaining screens; notification payloads and server-generated messages.
- Account-level language persistence for server notifications, with a versioned migration and contract-first generation if required.
- Validate both languages, full CI, security review and upgrade / backup / restore smoke tests.
- Do not merge or deploy until these gates pass.

Use `make lint test` and `make e2e` before release.
