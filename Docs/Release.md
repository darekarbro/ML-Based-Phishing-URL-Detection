# Release guide

## Component versions and versioning

| Component | Existing version |
| --- | --- |
| FastAPI OpenAPI metadata | 1.0.0 |
| Private frontend npm package | 0.0.0 |
| Chrome unpacked source | 1.0 |
| Firefox source and Mozilla listing | 1.1 |
| Repository release candidate | `v1.0.0-rc.1` (planned) |

Use SemVer for future repository tags. Patch releases fix compatible behavior, minor releases add compatible capabilities, and major releases may change a documented API or file contract. Browser package versions must increase within each store's accepted numeric format. Track browser-to-commit mappings in release notes, and record deployed API and dashboard revisions separately.

## Candidate release notes

Use [Unreleased](../CHANGELOG.md#unreleased) as the candidate notes. Set the GitHub title to **PhishGuard v1.0.0 – Release Candidate**, select prerelease, and target an audited commit on `main`. The listed components retain their current versions during preparation.

## Install and upgrade

Follow the [installation and upgrade guide](Install-Upgrade.md). Before API rollout, specify exact CORS origins and review any existing `predictions_log.csv` files for sensitive historical content. Use the optional feature export only where needed.

## Archive contents

GitHub's generated source archives honor the export rules in [`.gitattributes`](../.gitattributes). They omit CSV files, Joblib model files, legacy browser archives and old demo recordings. This setting applies to archives. Existing Git history and normal checkouts still contain the historical research files.

Validate the GitHub ZIP and tarball for the specific candidate commit before publishing. Run `python -m scripts.verify_source_archive <downloaded-archive>` for each format. Use `python -m scripts.package_extension chrome <commit> PhishGuard-Chrome-v1.0.0-rc.1.zip` to build the Chrome source package. The tool also accepts `firefox` for local QA. Include the repository license, verify the archive entry list and smoke-test the extracted package.

The upload candidates are the Chrome source ZIP, [evaluation report](Model-Evaluation.md), [model card](Model-Card.md), [installation guide](Install-Upgrade.md) and their SHA-256 manifest. Hold the Firefox ZIP until the repository source and published listing terms are confirmed. Keep the dataset and model binaries outside the release.

## Release acceptance

1. Confirm corpus and model provenance and redistribution terms. Use [private reporting](../SECURITY.md) to triage credential-shaped corpus matches. Reconcile the Firefox marketplace license with the source and artifact terms.
2. Verify a clean Git LFS checkout and a rehearsal deployment from the candidate commit. The public Space source still writes raw URLs to CSV. Before publication, have the hosting operator deploy the reviewed API, verify its serving revision, `GET /health` and CORS, and review historical logs and retention. Merge reviewed preparation changes after GitHub CI passes.
3. Run the [browser checklist](Privacy.md#browser-verification-checklist) on Chrome and Firefox. Confirm the published Firefox artifact's source commit and version. Test the upgrade from the published declaration of website activity to the source declaration of browsing activity, including consent denial and acceptance.
4. Generate source archives from the approved commit, model checksums and a model card, and separate browser archives that contain only the intended files and notices. Treat the tracked ZIPs as historical builds. The two checked-in Firefox ZIPs have identical bytes.
5. Record artifact checksums, runtime versions, and smoke-test evidence. Keep the release in draft while material concerns remain. Create the public tag and publish after the release checks pass.

For PyPI, decide whether to package the CLI alone or also support local inference. Define a `pyproject.toml` build target with a CLI entry point, test installed wheels in clean environments, verify dependency license notices, and resolve distribution rights for any bundled artifacts. Try TestPyPI before requesting a production release.

For Chrome Web Store, use the source build with a reviewed permission and privacy disclosure, confirm the build matches the tested commit, prepare store graphics and required notices, and submit through the maintainer's account after release approval.
