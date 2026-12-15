# PhishGuard open-source readiness audit

- Audit date · December 15, 2026
- Working branch · `open-source-readiness`
- Audit starting point · local `safe` at `ce1fa47`, which contained the branding and newer extension source at the start of the audit
- Review base · `main` at `9add497`, including the branding and upstream documentation updates

## Initial findings

| Area | Finding |
| --- | --- |
| Project and documentation | The application includes a React dashboard, a FastAPI API, a local HTTP CLI, a notebook, and two extension source trees. The old README described the shipped estimator as both Random Forest and XGBoost, identified the license as MIT, and included timing and production-readiness claims without verification. |
| Models and data | The exact shipped artifacts are a Random Forest and StandardScaler in Git LFS. The notebook selects a model using its reported holdout. The likely source dataset has unknown licensing in Kaggle metadata. The repository tracks the raw corpus and retains a historical reference to an extracted copy. |
| API and privacy | Source accepted malformed input, used credentialed wildcard CORS, wrote submitted URLs to a CSV on each scan, and returned internal error details. Relative model paths could fail when started from another directory. Pickle artifacts require a trusted source. |
| Browser integration | The source builds used broad required site access, reused hostname-level scores for URLs with different paths, and cached API errors for the session. Chrome interpolated values into HTML and both popups could present failed requests as a successful result. The Firefox listing reports MPL-2.0 while the repository includes GPL-2.0. |
| Dependencies and releases | No automated tests, lint workflow, community forms, or Git tags were present in the audited checkout. The initial frontend lint failed on JSX imports and the npm audit reported 11 findings. The two tracked Firefox ZIPs have identical bytes. Their manifests report 1.1 and the Chrome archive reports 1.0. These are historical packages. |

## Changes made

- Rebuilt the [README](../README.md) around the dashboard, official Firefox listing, source installation, API and CLI examples, an architecture diagram, and a captured dashboard screenshot using project branding. Replaced the frontend template README and marked historical design documents as such.
- Added contributor and conduct guides, private security reporting, issue and pull request templates, ownership, a changelog, and a roadmap. Applied the requested GitHub description, homepage, and 13 topics. Enabled and verified GitHub private vulnerability reporting.
- Added bounded HTTP(S) input validation, a health endpoint, an origin allowlist, stable error responses, offline suffix extraction, and artifact-relative model paths. Pinned the artifact-compatible scikit-learn release. The CLI now has a timeout and exits with a failure code on request errors.
- Preserved the optional Power BI export, disabled it by default, and left its legacy URL column blank. The existing production frontend API default remains available in the public Vite production configuration. The developer default points to loopback.
- Reworked extension error handling and made automatic scans an explicit choice. Source builds use temporary active-tab access or optional HTTP(S) host access. Prediction cache entries are tied to the exact URL and tab. A dismissed advisory warning applies to that tab URL, and a result arriving after navigation is discarded.
- Replaced overconfident UI copy with model-score language and reserved-domain examples. Updated the frontend lockfile and moved to supported ESLint 10.
- Verified model bytes against the Git LFS digests before loading. Checked detailed results against the complete feature schema across all clients and tightened hostname, port and Unicode validation.
- Corrected the Firefox source data declaration for URL transmission. Bound popup requests to the selected URL and invalidated stale scores after a failed rescan. Added dashboard keyboard controls, a fallback for disabled storage, and on-demand chart loading.

## Validation results

| Check | Result |
| --- | --- |
| Python | Python 3.13.6, 36 regression tests passed, Ruff passed, and pip dependency consistency check passed. |
| API and CLI | A live local Uvicorn check passed for health and Swagger. The documented CLI passed fast, detailed, and invalid-input checks. The backend has no separate build step. |
| Dashboard | Clean npm install, ESLint, and Vite build passed. Chromium rendered success and validation errors using responses from the local FastAPI implementation. With synthetic responses, fast and detailed modes, keyboard toggling and theme changes worked with and without storage. The initial JavaScript chunk was about 333 kB minified, with a separate 322 kB chart chunk. |
| Browser extensions | 21 JavaScript tests passed across the web client and both extension entry points. Chromium exercised the unpacked popup and worker through a detailed scan, simulated outage, cache invalidation and retry. Firefox temporarily installed the source. Mozilla's web-ext linter reported zero warnings and errors. |
| Dependency and secret scanning | npm and pip audits reported zero known vulnerabilities after remediation. A redacted Gitleaks scan flagged seven credential-shaped matches in the tracked URL corpus. The 41-commit history scan flagged 11 matches, all in raw or extracted dataset CSVs. The scanner establishes a pattern match, and the values remain unverified. |
| Documentation and CI | Mermaid CLI rendered the architecture block. Relative paths and anchors were checked, and actionlint passed. Review [the PR checks](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/pull/19/checks) for the current commit. The README badge tracks the default branch after integration. |
| Public services | The Vercel dashboard and Firefox listing responded successfully. The hosted API accepted a synthetic detailed request and the production dashboard's CORS preflight. Its `GET /health` returned 404 during PR review, so it does not expose the candidate API contract. Verify the deployed revision, production retention, and store upgrades before release. |

## Model evidence

`python -m scripts.evaluate_shipped_model` regenerated features for 90,036 rows from the notebook split without retraining. The shipped model measured 99.52% accuracy, 99.78% precision, 98.17% recall, and 98.96% F1, with 46 false positives and 383 false negatives. The notebook's candidate selection used this split. Generalization to unseen domains and later URLs remains unmeasured. Scores are advisory. [Model and dataset](Model.md)

## File inventory

| Change | Files |
| --- | --- |
| Created, community | `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `ROADMAP.md`, `.github/CODEOWNERS`, `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/{bug,feature,documentation,config}.yml` |
| Created, documentation and configuration | `Docs/{Model,Privacy,Release,Readiness-Audit}.md`, `Imgs/dashboard.png`, `.env.example`, `frontend/.env.example`, `pyproject.toml`, `requirements-dev.txt` |
| Created, execution and verification | `.github/workflows/{ci,dependencies}.yml`, `scripts/{__init__,evaluate_shipped_model}.py`, `tests/{test_api,test_cli}.py`, `tests/web-extensions.test.mjs`, `tests/example-features.json`, `frontend/src/features.js`, `frontend/src/components/RiskChart.jsx`, `firefox-extension/scanner.js`, `phishing-extension/scanner.js` |
| Modified, documentation and Python | `README.md`, `frontend/README.md`, `Docs/{Architecture,DPR,HLD,LLD,PROJECT_ANALYSIS}.md`, `.gitignore`, `API.py`, `feature_extraction.py`, `evaluate.py`, `predict.py`, `requirements.txt` |
| Modified, frontend and extensions | `frontend/{package.json,package-lock.json}`, `frontend/src/{App.jsx,api.js,index.css}`, `frontend/src/components/{ModeSelector,ResultCard,SearchBar}.jsx`, and each extension's `{background.js,manifest.json,popup.html,popup.js}` |
| Renamed or removed | Moved `frontend/.env` to `frontend/.env.production`. Removed generated `_metadata.json` and `package.json` files from both tracked Vite temporary dependency directories. |

The root license, model binaries, dataset, training notebook, extension versions, and tracked extension ZIPs were preserved. The audit did not create a release or publish a deployment or store update.

## Readiness and maintainer actions

**Contribution readiness** · The branch is ready for maintainer review, with documented setup, a private disclosure path, and automated checks. Consider requiring the successful CI jobs in branch protection. If a merge triggers production rollout, verify the hosted backend revision and privacy controls before merging.

**Stable release readiness** · Hold a stable release until the dataset matches are triaged and redistribution terms are recorded. Reconcile the Firefox license metadata with the source and published package. Then rehearse the deployment with explicit CORS origins, request-size limits, rate limits, and a review of historical logs. Run the full browser checklist with real permission grants and an upgrade of the published Firefox build. [Release guide](Release.md) · [Privacy and deployment](Privacy.md)

**First prerelease review** · The archive policy now excludes the raw data, model files and historical browser packages. This leaves earlier references and Git history intact. The public Space source still writes submitted URLs to CSV, and the live readiness endpoint still returns 404. Both issues must be addressed before adopting the hosted service as the release backend. Mozilla's signed 1.1 listing still reports MPL-2.0, and Firefox ZIP distribution remains under review. [Release guide](Release.md) · [Model card](Model-Card.md)

**Adoption and program submission** · After publishing the reviewed changes, use the live dashboard, official add-on, and reproducible evaluation to demonstrate what the project does. Publish a synthetic local demo and open scoped starter issues for clean-install reproduction, accessibility checks, and reserved-domain test coverage. Invite feedback from developers, students, researchers, and security practitioners, and report only observed outcomes. For Codex for Open Source, describe the maintainer's actual role and the planned uses for code review, maintenance, and release verification. [OpenAI program and application](https://openai.com/form/codex-for-oss/)

**Future distribution** · Validate a wheel and CLI entry point before planning a TestPyPI release. Resolve artifact distribution rights before bundling a model or data. Prepare a Chrome Web Store package after completing the privacy disclosure, source review, and real-browser smoke tests. [Release guide](Release.md)
