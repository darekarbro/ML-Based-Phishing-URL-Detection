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
| Valid detailed prediction | Same fields with a map of 20 named integers in `features` |
| Invalid URL or mode | 400 with an explanatory `detail` string |
| Invalid JSON or request types | 422 with validation details that omit submitted values |
| Unexpected prediction error | 500 with a generic message |

The probability field is a number on a 0–100 scale, and timestamps are ISO 8601 UTC strings. CORS applies to browser callers. See [README](../README.md#api-and-cli) for working requests and [deployment settings](Privacy.md#configuration) for frontend and backend configuration.
