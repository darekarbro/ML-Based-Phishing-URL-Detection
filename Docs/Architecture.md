# Architecture

PhishGuard has one request path for the dashboard, CLI, and browser extensions. The dashboard opens a configured API URL, the CLI uses a local FastAPI instance, and the source extensions use the public Hugging Face API. All three send JSON to `POST /predict`.

The API validates the URL and mode before passing the URL text to the shared extractor. The extractor produces 20 named values in training order. The shipped StandardScaler transforms the feature frame and the Random Forest evaluates the label-1 score. Detailed mode includes features in the response. The optional CSV export uses the same feature columns expected by older Power BI imports and leaves the URL column blank.

Training runs separately in [Training_Pipeline.ipynb](../Training_Pipeline.ipynb). It consumes the labeled CSV, runs the feature extractor, compares and tunes models, and writes the Joblib pair under `models/`. [Dataset, evaluation, and provenance](Model.md)

## API contract

| Request | Response |
| --- | --- |
| `GET /health` | 200 with `{"status":"ok"}` once the model is loaded, 503 when artifacts are unavailable |
| `POST /predict` | JSON object with `url` string and optional `mode` string. Mode is case-insensitive and defaults to `fast`. |
| Valid fast prediction | 200 with `probability`, `message`, `timestamp`, and `features: null` |
| Valid detailed prediction | Same fields with a map of the 20 named nonnegative integers in `features`. The [example fixture](../tests/example-features.json) is checked against `https://example.com/` by the API tests. |
| Invalid URL or mode | 400 with an explanatory `detail` string |
| Invalid JSON, request types or mode strings longer than 32 characters | 422 with validation details that omit submitted values |
| Unexpected prediction error | 500 with a generic message |

The probability field is a number on a 0–100 scale, and timestamps are ISO 8601 UTC strings. The dashboard labels scores from 40 as suspicious and from 70 as high. The extensions warn above 50. The optional radar chart uses fixed rules on selected features, independently of the Random Forest score. CORS applies to browser callers. See [README](../README.md#api-and-cli) for working requests and [deployment settings](Privacy.md#configuration) for frontend and backend configuration.
