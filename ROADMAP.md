# Roadmap

## Release prerequisites

- Record dataset provenance and redistribution terms. Reconcile the license declared by the Firefox listing with the source and packaging terms.
- Smoke-test Chrome and Firefox permissions, manual scans, automatic scans, warning overlays, and API failures in browser profiles.
- Verify a staging deployment, including CORS, no request body logging, rate limits, and health monitoring.

## Model and privacy

- Evaluate on time-separated, domain-grouped data with documented provenance. Publish confusion matrices and model hashes alongside the results.
- Measure false positives and false negatives by URL category. Review the UI and extension thresholds against the same evaluation.
- Investigate locally computed features or on-device inference to reduce the need to share complete URLs.

## Contributor entry points

- Reproduce local setup on an additional platform and improve the relevant documentation.
- Extend regression tests using reserved-domain examples. Help check keyboard navigation and screen reader output.
- Add a short classroom or developer demo that runs locally and explains what each interface sends to the API.

## Distribution

- Assess a small PyPI package with explicit CLI entry points, a wheel smoke test, and clear model and dataset distribution terms.
- Prepare a Chrome Web Store candidate after permission, privacy, licensing, and browser smoke tests. Publish through the maintainer's account only after approval.
