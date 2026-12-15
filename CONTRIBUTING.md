# Contributing to PhishGuard

1. Fork the [repository](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection). Clone your fork and add the upstream repository as the `upstream` remote. The regression tests generate their own small synthetic model and scaler.
2. Start work from the upstream default branch. Use a descriptive branch such as `fix/api-validation`, `docs/extension-install`, or `feat/local-scanning`.
3. Follow the [local setup](README.md#local-development). Install backend test tools with `python -m pip install -r requirements-dev.txt` and frontend dependencies with `npm --prefix frontend ci`.
4. Match the style of surrounding code. Keep the ordering of model features stable, keep equivalent Chrome and Firefox behavior in sync, and document API or data-handling changes.
5. Run the checks below. Use reserved domains such as `example.com` and `example.test`. Test extension changes in both browsers where available.
6. Use imperative commit subjects such as `Fix popup error handling` or `docs: update local setup`. Open a pull request from your fork to the upstream default branch. Describe the behavior, mention the relevant issue, and list the checks and environments used.

```sh
python -m ruff check API.py feature_extraction.py predict.py evaluate.py scripts tests
python -m pytest
npm --prefix frontend run lint
npm --prefix frontend run build
node --test tests/web-extensions.test.mjs
```

Use the [issue forms](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/issues/new/choose) for bugs, feature requests, and documentation improvements. Send vulnerability and privacy reports through [private reporting](SECURITY.md).

If you're new to the project, try a clean install, improve a confusing instruction, or add a single synthetic URL regression case. The [roadmap](ROADMAP.md#contributor-entry-points) lists more scoped contributions.
