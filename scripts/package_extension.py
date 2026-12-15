"""Package reviewed extension source from a Git commit."""

import argparse
import subprocess
import zipfile
from pathlib import Path

DIRECTORIES = {"chrome": "phishing-extension", "firefox": "firefox-extension"}
FILES = ("manifest.json", "background.js", "scanner.js", "popup.html", "popup.js", "style.css")
ICONS = tuple(f"icons/icon{size}.png" for size in (16, 32, 48, 128))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("browser", choices=DIRECTORIES)
    parser.add_argument("commit", help="Git revision containing the sources to package")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()

    revision = subprocess.check_output(
        ["git", "rev-parse", "--verify", "--end-of-options", f"{args.commit}^{{commit}}"], text=True,
    ).strip()
    directory = DIRECTORIES[args.browser]
    paths = {"LICENSE": "LICENSE", **{name: f"{directory}/{name}" for name in (*FILES, *ICONS)}}
    payloads = {
        name: subprocess.check_output(["git", "show", f"{revision}:{source}"])
        for name, source in paths.items()
    }
    with zipfile.ZipFile(args.output, "w") as archive:
        for name, payload in sorted(payloads.items()):
            entry = zipfile.ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, payload, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    print(f"{args.output.name} built from {revision}")


if __name__ == "__main__":
    main()
