# PhishGuard model evaluation report

On December 15, 2026, the release audit reproduced these figures using Python 3.13.6, scikit-learn 1.8.0 and the existing model and scaler. It did not retrain the model. The 80/20 row split used stratification and seed `42`. The evaluation covered 90,036 rows, including one malformed row handled with the notebook's all-zero fallback. Label 1 represents malicious URLs.

| Actual class | Predicted benign | Predicted malicious |
| --- | ---: | ---: |
| Benign | 69,102 | 46 |
| Malicious | 383 | 20,505 |

| Metric | Value |
| --- | ---: |
| Accuracy | 0.995235 |
| Precision | 0.997762 |
| Recall | 0.981664 |
| F1 | 0.989647 |

The notebook used the same holdout to rank model candidates. The evaluation does not measure performance on new domains or later URLs. The 46 false positives and 383 false negatives are observed errors on this split.

| Verified input | SHA-256 |
| --- | --- |
| `models/best_model.pkl` | `2465a9a6399f78186d2bf4b5a4dd7ba87a2d6b874b70b691d4d8c524b58ac054` |
| `models/scaler.pkl` | `4b76eb70e3b87c8a8d1f3e231086c16dc06c40807099610c0f33c54d72f537a2` |
| Corpus working copy used for the audit | `e40f2383fb3542b168087b96e43096de196e14ab049c49092771a31c244f3133` |

Git line-ending conversion can change the corpus working-copy hash. With authorized local inputs, run `python -m scripts.evaluate_shipped_model --dataset /path/to/local/urldata.csv`. The audit prints aggregate results and makes no network requests to corpus destinations. For methodology and limitations, see [Model and dataset](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/blob/main/Docs/Model.md).
