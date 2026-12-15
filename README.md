<img src="Imgs/logo-banner.png" alt="PhishGuard project banner" width="640">

# PhishGuard – ML-Based Phishing URL Detection

[**Open the live web app**](https://ml-based-phishing-url-detection.vercel.app/) · [**Install the official Firefox add-on**](https://addons.mozilla.org/addon/phishing-url-detector/)

[![GPL-2.0](https://img.shields.io/badge/license-GPL--2.0-blue)](LICENSE)
[![Source-only prerelease v1.0.0-rc.1](https://img.shields.io/badge/Source--only%20prerelease-v1.0.0--rc.1-blue)](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/releases/tag/v1.0.0-rc.1)
[![CI](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/actions/workflows/ci.yml)
[![Python 3.13](https://img.shields.io/badge/Python-3.13-3776ab)](requirements.txt)
[![GitHub stars](https://img.shields.io/github/stars/darekarbro/ML-Based-Phishing-URL-Detection)](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection)
[![GitHub forks](https://img.shields.io/github/forks/darekarbro/ML-Based-Phishing-URL-Detection)](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/forks)

PhishGuard scores links for phishing risk using measurable properties of the URL. Phishing links can imitate familiar brands and direct people to deceptive pages that request credentials or payment information. PhishGuard lets users inspect one additional signal before deciding how to handle a link.

- **Web dashboard** for quick scoring or inspection of the 20 input features.
- **REST API and CLI** for local development, scripted checks, and teaching examples.
- **Firefox and Chrome extension source** with toolbar scans and optional automatic warnings on loaded pages. Mozilla hosts the official Firefox add-on. Chrome installation uses the unpacked source.
- **Training and evaluation** with a Jupyter notebook, a model card, and an evaluation script for authorized local inputs.

The score is advisory. Legitimate URLs can score high, phishing URLs can score low, and the model can miss threats contained in page content. Use synthetic URLs with the hosted dashboard and extensions. The public API source writes submitted URLs to a CSV, and hosted retention has yet to be verified. [Privacy and deployment](Docs/Privacy.md)

## Architecture and stack

```mermaid
flowchart LR
    Web["React and Vite dashboard"] --> API["FastAPI · POST /predict"]
    CLI["Python CLI"] --> API
    Extensions["Chrome and Firefox extensions"] --> API
    API --> Features["20 lexical URL features"]
    Features --> Scaler["StandardScaler"]
    Scaler --> Forest["Random Forest"]
    Forest --> Result["Advisory score and optional feature values"]
    Forest --> CSV["Optional feature CSV export"]
    Dataset["Labeled URL CSV"] --> Notebook["Jupyter training notebook"]
    Notebook --> Scaler
    Notebook --> Forest
```

The dashboard uses React, Vite, Recharts, and Framer Motion. The service uses Python, FastAPI, pandas, scikit-learn, and Joblib. The Manifest V3 extensions use browser-native APIs and JavaScript. The CLI sends requests to the local API. The service analyzes URL text and performs inference without opening the submitted destination. [Architecture and deployment entry points](Docs/Architecture.md)

## Model evaluation

The notebook extracts lexical features, splits the labeled data 80/20 with stratification and seed `42`, fits a scaler on the training split, and compares Decision Tree, Random Forest, Logistic Regression, and XGBoost. It then tunes the selected model and exports the scaler and estimator.

The shipped Random Forest produced these results when reevaluated on the reconstructed 90,036-row notebook split. Precision, recall, and F1 use the malicious label as the positive class.

| Accuracy | Precision | Recall | F1 |
| --- | --- | --- | --- |
| 99.52% | 99.78% | 98.17% | 98.96% |

This is a historical, row-level split used during model selection. Future URLs and unseen domains require independent evaluation. The dataset's labels distinguish malicious and benign URLs, so the score can also reflect signals associated with malicious URLs beyond phishing. The [model documentation](Docs/Model.md) includes the confusion matrix, methodology, retrieval and retraining steps, and dataset attribution and licensing status.

## Local development

Use **Python 3.13**, **Node.js 24 LTS**, and **npm**. The [source-only prerelease](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/releases/tag/v1.0.0-rc.1) includes the application and training code. Local inference requires trusted model files under `models/`. Use copies you are authorized to use or [train on authorized data](Docs/Model.md#retraining).

```sh
git clone https://github.com/darekarbro/ML-Based-Phishing-URL-Detection.git
cd ML-Based-Phishing-URL-Detection
python -m venv .venv
```

Activate the environment with `source .venv/bin/activate` on macOS or Linux, or `.venv\Scripts\Activate.ps1` in Windows PowerShell. Install dependencies and start the API from the checkout.

```sh
python -m pip install -r requirements.txt
python -m uvicorn API:app --reload
```

Start the frontend in another terminal.

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Dev builds default to the local API at `http://127.0.0.1:8000`. For a different API, copy [frontend/.env.example](frontend/.env.example) to `frontend/.env.local` and replace the base URL. Production builds use the public API by default. Backend environment variables and proxy requirements are documented in [Privacy and deployment](Docs/Privacy.md).

## API and CLI

Open [local Swagger UI](http://127.0.0.1:8000/docs) with the API running. Use `GET /health` to check model readiness and `POST /predict` for scores. A clean source checkout returns HTTP 503 for readiness and valid predictions until verified model files are installed. For a shell-independent request, start with the [CLI](predict.py).

```sh
python predict.py https://example.com
python predict.py https://example.com --mode detailed
```

This PowerShell example sends the JSON request directly to the API.

```powershell
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8000/predict' -ContentType 'application/json' -Body '{"url":"https://example.com","mode":"detailed"}'
```

The default `fast` mode returns `probability` (a 0–100 model score), `message`, `timestamp` (UTC), and `features: null`. In `detailed` mode, `features` contains the 20 named feature values. The API accepts HTTP(S) URLs and bare hostnames up to 8,192 characters. Invalid URLs or modes return 400, malformed bodies return 422, and missing model artifacts return 503. See [the service contract](Docs/Architecture.md#api-contract) for error behavior.

## Browser extensions

**Firefox Store** · Install [Phishing URL Detector from Mozilla Add-ons](https://addons.mozilla.org/addon/phishing-url-detector/). The signed listing and the repository source follow separate release paths.

**Firefox development** · In Firefox 142 or later, open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, and select [firefox-extension/manifest.json](firefox-extension/manifest.json). Temporary installations expire on restart.

**Chrome development** · Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select [phishing-extension/](phishing-extension/). Use a current Chrome browser. The manifest requires Chrome 103 or later.

In either source build, open an HTTP(S) page and use the toolbar popup for a fast or detailed scan. To test automatic warnings, turn on **Scan pages automatically** and grant the requested website access. Both source builds use the hosted API by default. [Browser verification checklist and permissions](Docs/Privacy.md#browser-extensions)

## Project demo

![PhishGuard dashboard showing a detailed model score for example.com](Imgs/dashboard.png)

The [original Random Forest evaluation graphic](Imgs/confusion_matrix_Random_Forest.png) shows the notebook's initial candidate evaluation. See the [model documentation](Docs/Model.md#reevaluate-the-shipped-artifacts) for the separate evaluation of the shipped artifact.

## Repository structure

| Path | Contents |
| --- | --- |
| [API.py](API.py) · [predict.py](predict.py) | FastAPI service and local CLI |
| [feature_extraction.py](feature_extraction.py) · [evaluate.py](evaluate.py) | Shared lexical features and notebook evaluation helpers |
| [Training_Pipeline.ipynb](Training_Pipeline.ipynb) · [Docs/Model.md](Docs/Model.md) | Training notebook and instructions for local model inputs |
| [frontend/](frontend/) | React dashboard |
| [firefox-extension/](firefox-extension/) · [phishing-extension/](phishing-extension/) | Firefox and Chrome extension source |
| [Docs/](Docs/) · [tests/](tests/) | Architecture, model and privacy notes, release guide, and regression tests |

## Contributing and reporting

PhishGuard can support a local demo, a classroom exercise on model errors, or an experiment with URL features. Start with [CONTRIBUTING.md](CONTRIBUTING.md), [beginner contribution opportunities](ROADMAP.md#contributor-entry-points), and the [code of conduct](CODE_OF_CONDUCT.md). Report vulnerabilities through [GitHub private reporting](SECURITY.md).

The GitHub maintainer is [@darekarbro](https://github.com/darekarbro). See [the contributors graph](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/graphs/contributors), the [changelog](CHANGELOG.md), and the [roadmap](ROADMAP.md).

## License and acknowledgements

The repository contains the [GNU General Public License v2.0](LICENSE). The published Firefox listing declares MPL-2.0. The likely source of the research corpus is Siddharth Kumar's [Malicious And Benign URLs](https://www.kaggle.com/datasets/siddharthkumar25/malicious-and-benign-urls), whose public metadata lists its license as unknown. The source-only release excludes the corpus, model binaries and browser packages from its snapshot and assets. See [Licensing and provenance](Docs/Model.md#licensing-and-provenance) before redistributing these files. Thanks to the maintainers of scikit-learn, the Public Suffix List, FastAPI, React, and the other upstream dependencies.
