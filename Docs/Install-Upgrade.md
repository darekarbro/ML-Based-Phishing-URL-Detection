# PhishGuard installation and upgrade guide

## Dashboard and API

The public dashboard uses the separately hosted prediction service. Use a synthetic URL such as `https://example.com/` for demos. The source checkout supports a local dashboard, API and CLI. For the hosted logging status and deployment settings, see [Privacy and deployment](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/blob/main/Docs/Privacy.md).

Use Python 3.13, Node.js 24 LTS, npm and Git LFS. The generated GitHub source archives omit the model files and corpus. To run predictions, use a trusted checkout with verified LFS objects that you have permission to use or [train a compatible model](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/blob/main/Docs/Model.md#retraining) on appropriately licensed local data. The API reports 503 when the expected artifacts are missing or fail integrity checks.

Create a virtual environment from the project directory.

```sh
python -m venv .venv
```

Activate it with `source .venv/bin/activate` in Bash or `.venv\Scripts\Activate.ps1` in PowerShell. Then run the backend.

```sh
python -m pip install -r requirements.txt
python -m uvicorn API:app --host 127.0.0.1 --port 8000
```

In another terminal, run `npm --prefix frontend ci` and `npm --prefix frontend run dev`. Open [the local dashboard](http://localhost:5173) or run `python predict.py https://example.com/ --mode detailed` with the virtual environment activated. The API exposes readiness at `GET /health` and Swagger at `/docs`.

For upgrades, build in a fresh environment, confirm both model hashes and smoke-test health and prediction. Review how historical CSV logs were retained. Explicitly configure allowed origins and enable feature-only CSV export only when needed.

## Browser extensions

For Chrome, extract the source ZIP and load the extracted directory from `chrome://extensions` with **Developer mode** and **Load unpacked**. Reload the unpacked extension after replacing the files. Use a disposable profile to test optional website access and warning behavior.

Mozilla distributes the [official Firefox add-on](https://addons.mozilla.org/addon/phishing-url-detector/). For development, use Firefox 142 or later and temporarily load the source `manifest.json` from `about:debugging#/runtime/this-firefox`. The published add-on has its own upgrade and license terms.

Both source extensions send the selected URL to the hosted API. Automatic scanning in the source requires user opt-in and optional host access. Scores are advisory.

Verify downloaded files against `SHA256SUMS.txt` using `Get-FileHash` in PowerShell or `sha256sum -c SHA256SUMS.txt` in an environment with GNU coreutils.
