# Privacy and deployment

## Web dashboard, API, and CLI

The web dashboard sends the entered string to its configured FastAPI service. The CLI uses loopback by default. The request can contain a hostname, path, query string, fragment, or other private URL data. Use synthetic inputs on the public service. Operators are responsible for any reverse-proxy logs and hosted platform retention.

By default the revised API writes no prediction CSV. If a local operator enables `PHISHGUARD_LOG_FEATURES`, the file records timestamp, score, and features. The legacy URL column remains blank for Power BI imports. An existing file may contain earlier raw URL rows. Review access and retention before reusing the export. The CSV writer is intended for a single API process.

These CSV defaults apply to deployments running this source. On December 15, 2026, the [public Hugging Face Space source](https://huggingface.co/spaces/Omd1809/phishing-detector-api/blob/4e71b5ecd1e5edf1df50e5fa826ce4a068b25594/API.py) still passed raw submitted URLs to its CSV writer. The live service answered a synthetic prediction, and `GET /health` returned 404. The serving revision and retention policy still need operator verification.

The API loads Joblib artifacts from the local repository's model directory and does not accept artifact uploads. Before deserialization, it checks each file against the SHA-256 digests pinned in [API.py](../API.py). A missing file, an unresolved LFS pointer or a mismatched digest keeps the model unavailable. Joblib deserialization can execute code. Use a trusted checkout and review changes to the digests alongside the corresponding Git LFS objects.

### Configuration

| Setting | Use |
| --- | --- |
| `PHISHGUARD_CORS_ORIGINS` | Comma-separated exact origins. Defaults to the public Vercel URL and loopback Vite dev and preview origins. |
| `PHISHGUARD_LOG_FEATURES` | Set to `true` or `1` for the optional feature CSV. Defaults to disabled. |
| `VITE_API_URL` | Public base URL bundled at build time. Dev defaults to loopback and production uses the checked-in public endpoint unless overridden. |

Set backend variables in the shell or hosting environment before starting Uvicorn. [.env.example](../.env.example) lists the defaults. The Vite root is `frontend/`, and its output directory is `dist/`. Its production default targets the [Hugging Face API](https://omd1809-phishing-detector-api.hf.space/docs). Start the API from a checkout containing both LFS assets. Preview deployments with other origins require an explicit CORS entry.

The public prediction API is unauthenticated. CORS governs cross-origin browser requests. Give public deployments request-size and rate limits at the hosting or proxy layer and configure access logs to exclude request bodies. Configure a separate health check against `GET /health` after deploying this source.

## Browser extensions

Changes described here apply to the source builds. Consult the [official Firefox listing](https://addons.mozilla.org/addon/phishing-url-detector/) for the distributed version's declared permissions and data collection.

- Manual scans request the active tab and send the full HTTP(S) URL to the API over HTTPS. The popup and background script compare URL fingerprints before submission so a navigation cannot substitute another URL for the selected one. URLs with user credentials and unsupported schemes are skipped.
- Both manual and automatic scans transmit URLs. The Firefox source declares `browsingActivity` under [Mozilla's data collection categories](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/). The published 1.1 listing declares website activity. Verify the updated consent prompt before distributing a new build.
- Automatic scanning is off on a fresh source install. It can be enabled in the popup and requires the optional HTTP and HTTPS host permissions. Enabled scans run after page load. When a page changes its URL without reloading, the extension clears the previous indicator and the popup can scan the new URL on demand. Turning off the control requests revocation of the optional access.
- Required permissions are `activeTab`, `storage`, `scripting`, and the prediction API host. Script injection displays an advisory warning on an eligible tab after a high score. Browser-protected pages may forbid injection.
- The source stores one session result per tab ID, indexed to a SHA-256 fingerprint of the exact URL. It retains the score and any requested feature values until the tab closes, a rescan replaces or invalidates it, or the session ends. The fingerprint is an equality check and can be correlated with guessed URLs. The source stores the automatic-scan preference locally.
- The API receives paths, queries, and fragments, which affect the model features and can contain sensitive values. Leave automatic scanning off when browsing private sites. The warning can appear after content loads and cannot guarantee safe navigation.

### Browser verification checklist

Use a disposable profile. Load each extension from its source directory and open `https://example.com/`. Check fast and detailed results, then exercise an unavailable API, an unsupported page, permission denial, enabling/disabling automatic scanning, and navigation between two paths on one domain. For warning UI testing, use a controlled test response with a high score and verify dismissal and tab navigation. Never submit private browsing URLs as test data.
