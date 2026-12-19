"""Verify the published examples, relative links and report without network access."""

from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
REPO = "/GX-29/ai-experiments"
LOCAL_URLS = (
    ("github.com", REPO + "/blob/main/"),
    ("github.com", REPO + "/tree/main/"),
    ("raw.githubusercontent.com", REPO + "/main/"),
)


def repo_target(doc: Path, href: str) -> Path | None:
    url = urlsplit(href)
    path = unquote(url.path)
    if not url.netloc and not url.scheme:
        return doc.parent / path if path else doc
    for host, prefix in LOCAL_URLS:
        if url.hostname == host and path.startswith(prefix):
            return ROOT / path[len(prefix):]
    return None


def check_links() -> None:
    missing = []
    checked = 0
    for doc in sorted(ROOT.rglob("*.md")):
        if ".git" in doc.parts:
            continue
        for link in re.findall(r"\]\(([^)\s]+)\)", doc.read_text(encoding="utf-8")):
            target = repo_target(doc, link)
            if target is None:
                continue
            checked += 1
            if not target.resolve().is_relative_to(ROOT) or not target.exists():
                missing.append(f"{doc.relative_to(ROOT)} -> {link}")
    if missing:
        raise SystemExit("Missing or out-of-tree targets\n" + "\n".join(missing))
    print(f"Verified {checked} local Markdown link targets.", flush=True)


def run(*args: str) -> None:
    print(" ".join(args), flush=True)
    subprocess.run(args, cwd=ROOT, check=True)


def main() -> None:
    check_links()
    node = shutil.which("node")
    if node is None:
        raise SystemExit("Install Node.js 18 or newer to run the JavaScript tests.")
    run(sys.executable, "-B", "tools/report.py", "--check")
    examples = ROOT / "examples"
    suites = [ROOT / "tests", *sorted({p.parent for p in examples.rglob("test_*.py")})]
    for suite in suites:
        run(sys.executable, "-B", "-m", "unittest", "discover", "-s", str(suite.relative_to(ROOT)))
    run(node, "--test", *(str(p.relative_to(ROOT)) for p in sorted(examples.rglob("*.test.js"))))


if __name__ == "__main__":
    main()
