# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Check the editable project. Do not alter bundled libraries or their notices."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build import BRAND, ROOT

LINE_LIMIT = 120
LANGUAGES = {".js": "//", ".cjs": "//", ".css": "/*", ".py": "#", ".yml": "#", ".html": "<!--"}


def sources():
    yield ROOT / "build.py"
    for folder in ("src", "tools", "tests", ".github"):
        for path in sorted((ROOT / folder).rglob("*")):
            if path.suffix in LANGUAGES and path.is_file():
                yield path


def inspect(path, lines):
    first = int(bool(lines) and lines[0].startswith("#!"))
    expected = f"{LANGUAGES[path.suffix]} {BRAND}"
    if path.suffix == ".css":
        expected += " */"
    if path.suffix == ".html":
        expected += " -->"
    if lines[first : first + 1] != [expected]:
        yield first + 1, "missing project header"
    for index, line in enumerate(lines, 1):
        if len(line) > LINE_LIMIT:
            yield index, f"line exceeds {LINE_LIMIT} characters"
        if line != line.rstrip():
            yield index, "trailing whitespace"
        if (
            "src" in path.relative_to(ROOT).parts
            and ";base64," in line
            and len(line.split(";base64,", 1)[1]) > 64
        ):
            yield index, "put binary assets in assets/ and embed them at build time"


def main():
    failures = []
    checked = 0
    longest = 0
    for path in sources():
        checked += 1
        lines = path.read_text(encoding="utf-8").splitlines()
        longest = max(longest, max(map(len, lines), default=0))
        for line, message in inspect(path, lines):
            failures.append(f"{path.relative_to(ROOT)}:{line} {message}")
    if failures:
        raise SystemExit("\n".join(failures))
    print(f"PASS {checked} project files, longest line {longest} characters")


if __name__ == "__main__":
    main()
