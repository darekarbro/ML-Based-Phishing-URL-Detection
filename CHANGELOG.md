# Changelog

## Unreleased

## v1.0.0-rc.1

The first prerelease is source-only. The tagged snapshot excludes the historical data, pretrained models and packaged browser extensions. Local prediction requires authorized model files. See the [release guide](Docs/Release.md) and [installation guide](Docs/Install-Upgrade.md).

### Added

- Contributor, security, privacy, model evaluation, and release documentation.
- GitHub issue forms, a pull request checklist, and continuous integration.
- A model readiness endpoint at `GET /health`.
- An opt-in automatic scanning control for locally built extensions.
- A model card, evaluation report, and installation and upgrade guide.

### Changed

- Prediction errors use bounded URL validation and avoid echoing submitted values.
- Browser requests use a configured CORS origin list. API and extension scores are described as advisory.
- The optional CSV export is disabled by default and leaves the legacy URL column blank.
- Extension caches match the exact URL within the current tab, and errors can be retried.
- Model loading verifies the expected SHA-256 digests before deserialization. See [replacement instructions](Docs/Model.md#retraining) for intentionally retrained models.
- The Firefox source declares browsing activity for URL transmission. The published build is unchanged.
- The release snapshot and generated archives exclude the dataset, Joblib artifacts and historical extension ZIPs. The evaluator accepts an explicitly supplied local corpus. CI trains a small synthetic model for API tests.

### Fixed

- Frontend lint failures and handling of failed or malformed prediction responses.
- Extension use of stale scores after navigation, and successful-looking scans when the API fails.
- CLI timeout and exit status handling, and model loading when the API starts outside the repository root.
- Dashboard and CLI handling of malformed detailed results. Clients also stop prediction requests at redirects.
- Extension badges and warnings after in-page URL changes, and older automatic results overwriting a manual scan.
- Stale extension results after failed rescans and navigation between a popup request and its background lookup.
- Incomplete detailed feature sets across all clients and malformed hostnames, ports and Unicode in the API.
- Dashboard startup with blocked browser storage, keyboard access to detailed results, and the chart's 0–100 scale. Fast scans no longer load the chart library.

See the [release guide](Docs/Release.md) for existing component versions, preparation, and upgrade notes.
