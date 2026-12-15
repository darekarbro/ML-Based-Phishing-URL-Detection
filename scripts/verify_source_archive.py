"""Check a GitHub source archive or a ZIP snapshot of the current commit."""

import argparse
import io
import subprocess
import tarfile
import zipfile
from pathlib import Path, PurePosixPath

REQUIRED = {"LICENSE", "README.md", "API.py", "frontend/package.json", "phishing-extension/manifest.json"}
ALLOWED_ENV = {".env.example", "frontend/.env.example", "frontend/.env.production"}
EXCLUDED_FORMATS = {".csv", ".pkl", ".zip", ".xpi"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, nargs="?")
    args = parser.parse_args()

    payload = io.BytesIO(
        args.archive.read_bytes() if args.archive else subprocess.check_output(
            ["git", "archive", "--format=zip", "--prefix=source/", "HEAD"],
        ),
    )
    if zipfile.is_zipfile(payload):
        with zipfile.ZipFile(payload) as archive:
            names = [item.filename for item in archive.infolist() if not item.is_dir()]
    else:
        payload.seek(0)
        with tarfile.open(fileobj=payload) as archive:
            names = [item.name for item in archive if not item.isdir()]

    paths = {PurePosixPath(name).relative_to(PurePosixPath(name).parts[0]) for name in names}
    disallowed = sorted(str(path) for path in paths if (
        path.suffix.lower() in EXCLUDED_FORMATS
        or (path.name.startswith(".env") and path.as_posix() not in ALLOWED_ENV)
    ))
    missing = sorted(REQUIRED - {path.as_posix() for path in paths})
    if disallowed or missing:
        parser.exit(1, f"Unexpected files {disallowed}. Missing required source files {missing}.\n")
    print(f"Source archive checked. {len(paths)} files and no excluded artifacts.")


if __name__ == "__main__":
    main()
