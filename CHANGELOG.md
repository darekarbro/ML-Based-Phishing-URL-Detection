# Changelog

## Unreleased

### Added

- Contributor, security, privacy, model evaluation, and release documentation.
- GitHub issue forms, a pull request checklist, and continuous integration.
- A model readiness endpoint at `GET /health`.
- An opt-in automatic scanning control for locally built extensions.

### Changed

- Prediction errors use bounded URL validation and avoid echoing submitted values.
- Browser requests use a configured CORS origin list. API and extension scores are described as advisory.
- The optional CSV export is disabled by default and leaves the legacy URL column blank.
- Extension caches match the exact URL within the current tab, and errors can be retried.

### Fixed

- Frontend lint failures and handling of failed or malformed prediction responses.
- Extension use of stale scores after navigation, and successful-looking scans when the API fails.
- CLI timeout and exit status handling, and model loading when the API starts outside the repository root.
- Dashboard and CLI handling of malformed detailed results. Clients also stop prediction requests at redirects.
- Extension badges and warnings after in-page URL changes, and older automatic results overwriting a manual scan.

See the [release guide](Docs/Release.md) for existing component versions, preparation, and upgrade notes.
