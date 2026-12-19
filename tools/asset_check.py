"""Compare a media folder with a saved inventory. The demo uses synthetic files."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import stat
import sys
from tempfile import TemporaryDirectory


def digest(path):
    value = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            value.update(block)
    return value.hexdigest()


def scan(root):
    """Record regular files by relative name. Reject links and special files."""
    files = {}

    def visit(folder):
        for item in sorted(folder.iterdir()):
            mode = item.lstat().st_mode
            if stat.S_ISDIR(mode):
                visit(item)
            elif stat.S_ISREG(mode):
                files[item.relative_to(root).as_posix()] = digest(item)
            else:
                raise ValueError(f"Unsupported file or symbolic link: {item}")

    visit(root)
    return files


def save(root, manifest):
    if manifest.resolve().is_relative_to(root.resolve()):
        raise ValueError("Keep the manifest outside the asset folder.")
    files = scan(root)
    if not files:
        raise ValueError("Cannot establish a baseline from an empty folder.")
    with manifest.open("x", encoding="utf-8", newline="\n") as output:
        json.dump({"sha256": files}, output, indent=2, sort_keys=True)
        output.write("\n")
    return len(files)


def load(manifest):
    data = json.loads(manifest.read_text(encoding="utf-8"))
    files = data.get("sha256") if isinstance(data, dict) else None
    if not isinstance(files, dict) or not files or any(
        not name or not isinstance(value, str) or not re.fullmatch(r"[0-9a-f]{64}", value)
        for name, value in files.items()
    ):
        raise ValueError("Expected a nonempty SHA-256 manifest.")
    return files


def compare(expected, actual):
    shared = expected.keys() & actual.keys()
    changed = {key for key in shared if expected[key] != actual[key]}
    return {
        "missing": sorted(expected.keys() - actual.keys()),
        "changed": sorted(changed),
        "extra": sorted(actual.keys() - expected.keys()),
    }


def check(root, manifest):
    expected = load(manifest)
    diff = compare(expected, scan(root))
    matched = len(expected) - len(diff["missing"]) - len(diff["changed"])
    print(f"{matched}/{len(expected)} matched  |  " +
          "  |  ".join(f"{len(names)} {label}" for label, names in diff.items()))
    for label, names in diff.items():
        for name in names:
            print(f"  {label:7} {name}")
    return int(any(diff.values()))


def demo():
    with TemporaryDirectory() as tmp:
        root = Path(tmp) / "scenes"
        manifest = Path(tmp) / "baseline.json"
        for number in range(1, 20):
            scene = root / f"scene-{number:02d}"
            scene.mkdir(parents=True)
            for role in ("image", "video", "narration"):
                (scene / f"{role}.txt").write_bytes(f"{number}/{role}".encode())
        save(root, manifest)
        print("Synthetic resume")
        clean = check(root, manifest)
        (root / "scene-03/video.txt").unlink()
        (root / "scene-07/narration.txt").write_bytes(b"alternate take")
        (root / "scene-12/draft.txt").write_bytes(b"draft")
        print("Injected changes")
        altered = check(root, manifest)
        return int(clean != 0 or altered != 1)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    commands.add_parser("demo", help="run the 19-scene example in a temporary folder")
    for action, help_text in (("save", "create a new inventory"), ("check", "compare files")):
        command = commands.add_parser(action, help=help_text)
        command.add_argument("folder", type=Path)
        command.add_argument("manifest", type=Path)
    args = parser.parse_args(argv)
    try:
        if args.action == "demo":
            return demo()
        if args.action == "save":
            print(f"Recorded {save(args.folder, args.manifest)} files.")
            return 0
        return check(args.folder, args.manifest)
    except (OSError, ValueError) as exc:
        print(f"Asset check failed: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
