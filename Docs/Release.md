# Release guide

## Component versions and versioning

| Component | Existing version |
| --- | --- |
| FastAPI OpenAPI metadata | 1.0.0 |
| Private frontend npm package | 0.0.0 |
| Chrome unpacked source | 1.0 |
| Firefox source and Mozilla listing | 1.1 |
| Repository prerelease | `v1.0.0-rc.1` (source-only) |

Use SemVer for future repository tags. Patch releases fix compatible behavior, minor releases add compatible capabilities, and major releases may change a documented API or file contract. Browser package versions must increase within each store's accepted numeric format. Track browser-to-commit mappings in release notes, and record deployed API and dashboard revisions separately.

## Source-only prerelease

Use the [changelog entry](../CHANGELOG.md#v100-rc1) for the publication notes. The release includes the GPL-2.0 source, training notebook, and documentation. The tagged Git tree, generated source archives, and uploaded assets exclude the raw corpus, pretrained artifacts, and browser packages. The public hosting services and signed extension follow their own deployment and release processes.

## Install and upgrade

Follow the [installation and upgrade guide](Install-Upgrade.md). Before API rollout, specify exact CORS origins and review any existing `predictions_log.csv` files for sensitive historical content. Use the optional feature export only where needed.

## Archive contents

Data and model files and browser packages are excluded from the release tree itself. Old Git revisions still have their historical contents. The export rules in [`.gitattributes`](../.gitattributes) also omit CSV files, model files, compressed packages and old demo recordings from generated archives.

Validate the candidate Git tree with `python -m scripts.verify_source_archive --ref <commit>`. Check GitHub's generated ZIP and tarball with `python -m scripts.verify_source_archive <downloaded-archive>` for each format. CI runs lint and regression tests with a synthetic model generated from reserved-domain examples.

The only uploaded assets are the [evaluation report](Model-Evaluation.md), [model card](Model-Card.md), [installation guide](Install-Upgrade.md), and their SHA-256 manifest.

## Requirements for future artifact distribution and hosting

1. Confirm corpus and model provenance and redistribution terms. Use [private reporting](../SECURITY.md) to triage credential-shaped corpus matches. Reconcile the Firefox marketplace license with the source and artifact terms.
2. Before rolling out the production service, have the hosting operator deploy the reviewed API, verify its serving revision, `GET /health` and CORS, and review historical logs and retention. The public Space source previously audited still writes raw URLs to CSV. The source-only prerelease does not certify that service.
3. Run the [browser checklist](Privacy.md#browser-verification-checklist) on Chrome and Firefox. Confirm the published Firefox artifact's source commit and version. Test the upgrade from the published declaration of website activity to the source declaration of browsing activity, including consent denial and acceptance.
4. Build browser archives from reviewed source only after the license and hosted privacy checks pass. Use `python -m scripts.package_extension <browser> <commit> <output.zip>`, verify the archive entry list, and smoke-test the extracted code.
5. Record artifact checksums, runtime versions, and smoke-test evidence before distributing newly approved assets.

For PyPI, decide whether to package the CLI alone or also support local inference. Define a `pyproject.toml` build target with a CLI entry point, test installed wheels in clean environments, verify dependency license notices, and resolve distribution rights for any bundled artifacts. Try TestPyPI before requesting a production release.

For Chrome Web Store, use the source build with a reviewed permission and privacy disclosure, confirm the build matches the tested commit, prepare store graphics and required notices, and submit through the maintainer's account after release approval.
