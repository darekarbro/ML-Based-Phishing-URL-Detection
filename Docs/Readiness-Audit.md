# PhishGuard open-source readiness audit

- Audit date · December 15, 2026
- Working branch · `open-source-readiness`
- Audit starting point · local `safe` at `ce1fa47`, which contained the branding and newer extension source at the start of the audit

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

## Validation results

| Check | Result |
| --- | --- |
| Python | Python 3.13.6, 26 regression tests passed, Ruff passed, and pip dependency consistency check passed. |
| API and CLI | A live local Uvicorn check passed for health and Swagger. The documented CLI passed fast, detailed, and invalid-input checks. The backend has no separate build step. |
| Dashboard | Clean npm install, ESLint, and Vite build passed. Chromium rendered success and validation errors using real responses produced by the local FastAPI implementation. Vite still reports a main JavaScript chunk above 500 kB, about 647 kB minified. |
| Browser extensions | Thirteen JavaScript tests passed across the frontend client and both extension entry points. Chromium loaded the unpacked Chrome service worker and popup, and Firefox temporarily installed the Firefox source. Mozilla's web-ext linter reported zero warnings and errors. |
| Dependency and secret scanning | npm and pip audits reported zero known vulnerabilities after remediation. A redacted Gitleaks scan flagged seven credential-shaped matches in the tracked URL corpus. The 41-commit history scan flagged 11 matches, all in raw or extracted dataset CSVs. The scanner establishes a pattern match, and the values remain unverified. |
| Documentation and CI | Mermaid CLI rendered the architecture block. Relative paths and anchors were checked, and actionlint passed. The GitHub-hosted jobs and default-branch status badge require the workflow to be published and run on GitHub. |
| Public services | The Vercel dashboard and Firefox listing responded successfully. The hosted API accepted a synthetic detailed request and the production dashboard's CORS preflight. Its `GET /health` returned 404 during PR review, so it does not expose the candidate API contract. Verify the deployed revision, production retention, and store upgrades before release. |

## Model evidence

`python -m scripts.evaluate_shipped_model` regenerated features for 90,036 rows from the notebook split without retraining. The shipped model measured 99.52% accuracy, 99.78% precision, 98.17% recall, and 98.96% F1, with 46 false positives and 383 false negatives. The notebook's candidate selection used this split. Generalization to unseen domains and later URLs remains unmeasured. Scores are advisory. [Model and dataset](Model.md)

## File inventory

| Change | Files |
| --- | --- |
| Created, community | `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `ROADMAP.md`, `.github/CODEOWNERS`, `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/{bug,feature,documentation,config}.yml` |
| Created, documentation and configuration | `Docs/{Model,Privacy,Release,Readiness-Audit}.md`, `Imgs/dashboard.png`, `.env.example`, `frontend/.env.example`, `pyproject.toml`, `requirements-dev.txt` |
| Created, execution and verification | `.github/workflows/{ci,dependencies}.yml`, `scripts/{__init__,evaluate_shipped_model}.py`, `tests/{test_api,test_cli}.py`, `tests/web-extensions.test.mjs`, `firefox-extension/scanner.js`, `phishing-extension/scanner.js` |
| Modified, documentation and Python | `README.md`, `frontend/README.md`, `Docs/{Architecture,DPR,HLD,LLD,PROJECT_ANALYSIS}.md`, `.gitignore`, `API.py`, `feature_extraction.py`, `evaluate.py`, `predict.py`, `requirements.txt` |
| Modified, frontend and extensions | `frontend/{package.json,package-lock.json}`, `frontend/src/{App.jsx,api.js}`, `frontend/src/components/{ResultCard,SearchBar}.jsx`, and each extension's `{background.js,manifest.json,popup.html,popup.js}` |
| Renamed or removed | Moved `frontend/.env` to `frontend/.env.production`. Removed generated `_metadata.json` and `package.json` files from both tracked Vite temporary dependency directories. |

The root license, model binaries, dataset, training notebook, extension versions, and tracked extension ZIPs were preserved. The audit did not create a release or publish a deployment or store update.

## Readiness and maintainer actions

**Contribution readiness** · The branch is ready for maintainer review, with documented setup, a private disclosure path, and automated checks. Wire the workflow jobs into branch protection after the first successful GitHub run. Review the changes above the default branch because the work includes the branding and extension commits from `safe`.

**Stable release readiness** · Hold a stable release until the dataset matches are triaged and redistribution terms are recorded. Reconcile the Firefox license metadata with the source and published package. Then rehearse the deployment with explicit CORS origins, request-size limits, rate limits, and a review of historical logs. Run the full browser checklist with real permission grants and an upgrade of the published Firefox build. [Release guide](Release.md) · [Privacy and deployment](Privacy.md)

**Adoption and program submission** · After publishing the reviewed changes, use the live dashboard, official add-on, and reproducible evaluation to demonstrate what the project does. Publish a synthetic local demo and open scoped starter issues for clean-install reproduction, accessibility checks, and reserved-domain test coverage. Invite feedback from developers, students, researchers, and security practitioners, and report only observed outcomes. For Codex for Open Source, describe the maintainer's actual role and the planned uses for code review, maintenance, and release verification. [OpenAI program and application](https://openai.com/form/codex-for-oss/)

**Future distribution** · Validate a wheel and CLI entry point before planning a TestPyPI release. Resolve artifact distribution rights before bundling a model or data. Prepare a Chrome Web Store package after completing the privacy disclosure, source review, and real-browser smoke tests. [Release guide](Release.md)
