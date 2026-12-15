# Release guide

## Component versions and versioning

| Component | Existing version |
| --- | --- |
| FastAPI OpenAPI metadata | 1.0.0 |
| Private frontend npm package | 0.0.0 |
| Chrome unpacked source | 1.0 |
| Firefox source and Mozilla listing | 1.1 |
| Repository | No Git tag in the audited checkout |

Use SemVer for future repository tags. Patch releases fix compatible behavior, minor releases add compatible capabilities, and major releases may change a documented API or file contract. Browser package versions must increase within each store's accepted numeric format. Track browser-to-commit mappings in release notes, and record deployed API and dashboard revisions separately.

## Candidate release notes

Use [Unreleased](../CHANGELOG.md#unreleased) as the candidate notes. Call out bounded URL input, advisory messaging, changed CORS defaults, the optional URL-free CSV export, and permission changes in the source extensions. The listed components retain their current versions during this preparation.

## Install and upgrade

Follow the [installation guide](../README.md#local-development) in a new virtual environment and fetch both model assets with Git LFS. Rebuild the frontend with `npm ci` and `npm run build`. Before API rollout, specify extra CORS origins and review any existing `predictions_log.csv` files for sensitive historical content. Use the optional feature export only where needed. Update unpacked extensions by reloading the respective source directory. Grant optional website access again where automatic scanning is desired. Firefox listing updates are managed through Mozilla Add-ons.

## Release acceptance

1. Confirm the bundled corpus's redistribution terms, triage credential-shaped dataset matches privately, and reconcile the Firefox marketplace license with the source and artifact terms.
2. Verify a clean Git LFS checkout and rehearsal deployments from the candidate commit. Before accepting a production deployment, verify the Hugging Face backend revision, `GET /health`, the dashboard origin's CORS preflight, and request logging and retention. Merge a reviewed candidate after GitHub CI passes.
3. Run the [browser checklist](Privacy.md#browser-verification-checklist) on Chrome and Firefox. Confirm the published Firefox artifact's source commit and version. Test the upgrade from the published declaration of website activity to the source declaration of browsing activity, including consent denial and acceptance.
4. Generate source archives from the approved commit, model checksums and a model card, and separate browser archives that contain only the intended files and notices. Treat the tracked ZIPs as historical builds. The two checked-in Firefox ZIPs have identical bytes.
5. Record artifact checksums, runtime versions, and smoke-test evidence. Publish a release or store update only after maintainer approval.

For PyPI, decide whether to package the CLI alone or also support local inference. Define a `pyproject.toml` build target with a CLI entry point, test installed wheels in clean environments, verify dependency license notices, and resolve distribution rights for any bundled artifacts. Try TestPyPI before requesting a production release.

For Chrome Web Store, use the source build with a reviewed permission and privacy disclosure, confirm the build matches the tested commit, prepare store graphics and required notices, and submit through the maintainer's account after release approval.
