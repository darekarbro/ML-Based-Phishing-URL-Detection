# PhishGuard Random Forest model card

| Field | Details |
| --- | --- |
| Model | scikit-learn 1.8.0 Random Forest with 300 trees and a maximum depth of 20 |
| Input | 20 ordered lexical URL features and a separately fitted StandardScaler |
| Output | Uncalibrated score for the malicious class from 0 to 100 |
| Intended use | Advisory analysis, teaching and URL feature inspection |
| Out of scope | Definitive safety decisions, content analysis, certificate checks and redirect-chain inspection |
| Training labels | Benign and malicious. Malicious includes more categories than phishing. |
| Evaluation | Reconstructed 90,036-row split also used in candidate selection. See the [evaluation report](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/blob/main/Docs/Model-Evaluation.md). |
| Known limitations | Domain overlap across splits, stale labels, classification errors, and behavior that is invisible in URL text |
| Redistribution | The corpus and model binaries are excluded from the tagged snapshot and assets. The corpus provenance and model redistribution terms need verification. |

Inference analyzes text without loading the destination. Private links can contain account identifiers, tokens and other sensitive data. Use local inference where appropriate. Review the [training and evaluation provenance](https://github.com/darekarbro/ML-Based-Phishing-URL-Detection/blob/main/Docs/Model.md) before training or reproducing figures.
