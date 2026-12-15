"""Check source-only Git trees and GitHub-generated source archives."""

import argparse
import io
import subprocess
import tarfile
import zipfile
from pathlib import Path, PurePosixPath

REQUIRED = {
    "LICENSE", "README.md", "API.py", "frontend/package.json",
    "firefox-extension/manifest.json", "phishing-extension/manifest.json",
}
ALLOWED_ENV = {".env.example", "frontend/.env.example", "frontend/.env.production"}
EXCLUDED_FORMATS = {".csv", ".pkl", ".pickle", ".joblib", ".zip", ".xpi", ".crx"}


def archive_paths(payload):
    if zipfile.is_zipfile(payload):
        with zipfile.ZipFile(payload) as archive:
            names = [item.filename for item in archive.infolist() if not item.is_dir()]
    else:
        payload.seek(0)
        with tarfile.open(fileobj=payload) as archive:
            names = [item.name for item in archive if not item.isdir()]

    return {PurePosixPath(name).relative_to(PurePosixPath(name).parts[0]) for name in names}


def verify_paths(paths, label):
    disallowed = sorted(str(path) for path in paths if (
        path.suffix.lower() in EXCLUDED_FORMATS
        or (path.name.startswith(".env") and path.as_posix() not in ALLOWED_ENV)
    ))
    missing = sorted(REQUIRED - {path.as_posix() for path in paths})
    if disallowed or missing:
        raise SystemExit(f"{label}. Unexpected files {disallowed}. Missing required source files {missing}.")
    print(f"{label} checked. {len(paths)} files and no excluded artifacts.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, nargs="?")
    parser.add_argument("--ref", default="HEAD", help="Git revision to check when no archive is supplied")
    args = parser.parse_args()

    if args.archive:
        payload = io.BytesIO(args.archive.read_bytes())
    else:
        revision = subprocess.check_output(
            ["git", "rev-parse", "--verify", "--end-of-options", f"{args.ref}^{{commit}}"], text=True,
        ).strip()
        names = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", "-z", revision], text=True)
        verify_paths({PurePosixPath(name) for name in names.split("\0") if name}, "Git tree")
        payload = io.BytesIO(
            subprocess.check_output(["git", "archive", "--format=zip", "--prefix=source/", revision]),
        )
    verify_paths(archive_paths(payload), "Source archive")


if __name__ == "__main__":
    main()
