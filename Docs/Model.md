# Model and dataset

## Corpus and labels

The tracked `urldata.csv` contains 450,176 populated, distinct URL strings. The `label` and `result` columns agree on 345,738 benign rows (0) and 104,438 malicious rows (1). The unnamed first column is a row index. Some corpus entries represent real suspicious destinations. Treat them as inert text in examples and experiments.

Reference checkout SHA-256 for the raw CSV is `e40f2383fb3542b168087b96e43096de196e14ab049c49092771a31c244f3133`. Git line-ending conversion can change the working-copy hash.

## Features and training

[Feature extraction](../feature_extraction.py) supplies 20 ordered integers. Characteristics include lexical length and character counts, hostname and suffix properties, path and query structure, shorteners, and a keyword flag. Subdomain counting and suffix matching use the `tldextract` bundled Public Suffix List with network updates disabled. The IP feature recognizes IPv4. The HTTPS flag describes the scheme, and the features describe the input string.

The [notebook](../Training_Pipeline.ipynb) reads `result` when present, extracts features with multiprocessing, and uses an all-zero vector when parsing fails. Its derived CSV contains the raw links and should remain local. The stratified split uses test size 0.2 and random seed 42. `StandardScaler` fits the training split only. Decision Tree, Random Forest, Logistic Regression, and XGBoost are compared using the same split. The notebook selects by held-out F1 and tunes the selected estimator using three randomized candidates and three training-set cross-validation folds. The shipped estimator is a 300-tree Random Forest with maximum depth 20 and classes 0 and 1. The shipped model and scaler use scikit-learn 1.8.0.

## Reevaluate the shipped artifacts

Install the backend requirements and obtain the exact model artifacts and an authorized local copy of the corpus. The source release archives omit both. The command below rebuilds features for the deterministic holdout, uses the shipped scaler and classifier, and prints aggregate results.

```sh
python -m scripts.evaluate_shipped_model --dataset /path/to/local/urldata.csv
```

The December 15, 2026 audit on Python 3.13.6 evaluated 90,036 rows, including one malformed entry handled with the notebook's fallback. The matrix uses actual rows and predicted columns in benign, malicious order.

| Actual class | Predicted benign | Predicted malicious |
| --- | ---: | ---: |
| Benign | 69,102 | 46 |
| Malicious | 383 | 20,505 |

| Metric | Shipped model |
| --- | ---: |
| Accuracy | 0.995235 |
| Precision | 0.997762 |
| Recall | 0.981664 |
| F1 | 0.989647 |

The notebook's saved comparison figures describe the initial candidate models before tuning. The reconstructed holdout is the same split used to rank candidates, so these metrics can overstate performance in an independent deployment. A random split can also place variations of the same domain in both sets. New domains, stale or noisy labels, class imbalance, mixed malicious categories, and changes in URL patterns can all affect real-world scores. The 46 benign false positives and 383 missed malicious URLs illustrate both types of model error. The API emits an uncalibrated score. The dashboard and extension use their own presentation thresholds.

## Retraining

Work in a separate checkout to protect the shipped model, scaler, and notebook plots. Install the base requirements and a notebook runner, then open the notebook from the repository root.

```sh
python -m pip install -r requirements.txt notebook
python -m notebook Training_Pipeline.ipynb
```

Use a fresh workspace without a derived `urldata_extracted.csv` so cached features cannot silently outlive a corpus or extractor change. Run the cells in order. The final cell overwrites both pickles in that checkout. Record the input and output checksums, dependency versions, data split, and threshold.

The API and evaluation script verify the shipped artifact hashes on startup. For an intentional replacement built from trusted inputs, calculate the new SHA-256 digests with `Get-FileHash models/*.pkl` in PowerShell or `sha256sum models/*.pkl` on Linux. Review the training run and update `ARTIFACT_SHA256` in [API.py](../API.py) with the lowercase digests in the same change as the two LFS files. A mismatch during normal installation should be investigated with `git lfs pull` and a check against the reviewed commit.

Before releasing new artifacts, evaluate on a separate domain-grouped or time-separated corpus and rerun API regression tests. Review the reference score for the synthetic example in [the API tests](../tests/test_api.py) when the model changes. The [roadmap](../ROADMAP.md) tracks this evaluation work.

## Licensing and provenance

- The repository includes [GPL-2.0](../LICENSE). Existing source, requirements, and build outputs retain their established license files.
- Siddharth Kumar's [Malicious And Benign URLs](https://www.kaggle.com/datasets/siddharthkumar25/malicious-and-benign-urls) is a likely corpus source based on matching filename and counts. Its [Kaggle metadata](https://www.kaggle.com/api/v1/datasets/view/siddharthkumar25/malicious-and-benign-urls) identifies the dataset license as **Unknown**. The original revision and redistribution permission still need a provenance record from the maintainer. A license on a related notebook does not establish corpus rights.
- The [Firefox Add-ons listing](https://addons.mozilla.org/addon/phishing-url-detector/) identifies the signed 1.1 listing as **MPL-2.0**. The source directories have the repository GPL-2.0 license file above them. The maintainer should verify which terms apply to the published archive and the source before a new distribution.
- The model and scaler checksums verify their bytes. The training corpus provenance and model redistribution terms still need maintainer verification. Neither artifact is an upload candidate.
- Major dependency license families include BSD-style terms for scikit-learn, NumPy, pandas, and Joblib, MIT for FastAPI, React, and Vite, and Apache-2.0 for XGBoost and Requests. When preparing distributions, inventory exact package versions and their bundled notices, including the Public Suffix List data licensed under MPL-2.0. [Public Suffix List](https://publicsuffix.org/list/)
