# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Check the reviewed distribution inventory and the generated offline page."""

import hashlib
import json
import re
import struct
import sys
import zlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build
from tools.package_release import read_sources

PATTERNS = {
    "private_key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "api_token": (
        r"(?:sk-proj-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{25,}|"
        r"github_pat_[A-Za-z0-9_]{25,}|AIza[A-Za-z0-9_-]{30,})"
    ),
    "cloud_document": r"(?:docs|drive)\.google\.com/(?:document/|file/|drive/)",
    "file_receipt": r"libfile_[a-z0-9_]+-[a-z0-9]{20,}",
    "local_path": r"/(?:workspace/scratch|mnt/data|home/[^/ ]+|Users/[^/ ]+)/",
    "token_other": r"(?:AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{16,}|Bearer [A-Za-z0-9._~-]{24,})",
    "personal_address": r"[\w.+-]+@(?:gmail|hotmail|outlook)\.com",
}
NETWORK = re.compile(
    r"\b(fetch|WebSocket|XMLHttpRequest|sendBeacon|EventSource|importScripts)\s*\("
)
SCREENSHOTS = {"docs/title.png", "docs/board.png"}


def check_screenshot(name, data):
    """Allow browser PNG captures with no ancillary metadata or trailing bytes."""
    if name not in SCREENSHOTS or not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError(f"Unexpected screenshot {name}")
    offset = 8
    pixels = 0
    while offset + 12 <= len(data):
        length, tag = struct.unpack_from(">I4s", data, offset)
        end = offset + 8 + length
        if end + 4 > len(data):
            break
        checksum = struct.unpack_from(">I", data, end)[0]
        if zlib.crc32(data[offset + 4 : end]) != checksum:
            break
        if offset == 8:
            if tag != b"IHDR" or length != 13:
                break
        elif tag == b"IDAT":
            pixels += length
        elif tag == b"IEND" and pixels and not length and end + 4 == len(data):
            return
        else:
            break
        offset = end + 4
    raise ValueError(f"Damaged PNG or unexpected metadata in {name}")


def audit_sources(files):
    """Report locations and categories of matches without copying their contents."""
    findings = []
    inventory = []
    scanned = 0
    for name, data in sorted(files.items()):
        if name == "SHA256SUMS.txt":
            continue
        if name.startswith(("assets/", "vendor/", "data/", "src/engine/")) or name in SCREENSHOTS:
            inventory.append(
                {"path": name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
            )
        if name.lower().endswith(".png"):
            check_screenshot(name, data)
            continue
        if name.endswith((".woff", ".woff2")) and name in build.PINS:
            continue
        text = data.decode("utf-8")
        scanned += 1
        if name.startswith("src/") and NETWORK.search(text):
            raise ValueError(f"Network API in {name}")
        for label, pattern in PATTERNS.items():
            for match in re.finditer(pattern, text, re.I):
                line = text.count("\n", 0, match.start()) + 1
                findings.append({"file": name, "line": line, "pattern": label})
    if findings:
        raise ValueError(f"Review distribution findings: {findings}")
    return {
        "pinned_files": len(build.PINS),
        "scanned_text_files": scanned,
        "patterns": list(PATTERNS),
        "findings": findings,
        "limits": "Checks listed files for selected patterns. Cannot establish rights or detect all secrets.",
        "assets_and_engine": inventory,
    }


def audit_game(html):
    if (
        html.count("<script") != 4
        or html.count("<script>") != 2
        or "connect-src 'none'" not in html
    ):
        raise ValueError("Unexpected offline script layout or connection policy")
    if re.search(r"<(?:iframe|embed|object|link)\b|<script[^>]+src\s*=", html, re.I):
        raise ValueError("Unexpected external resource tag")
    if re.search(r"data:(?:audio|video)/|data:image/webp;base64,", html, re.I):
        raise ValueError("Unexpected embedded media in the offline game")


def main():
    files = read_sources()
    for name in build.PINS:
        if name not in files:
            raise ValueError(f"Missing pinned source {name}")
        build.pinned(name)
    report = audit_sources(files)
    audit_game(build.DEFAULT_OUTPUT.read_text(encoding="utf-8"))
    report_path = build.ROOT / "qa/source-audit.json"
    report_path.parent.mkdir(exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(
        "PASS",
        report["scanned_text_files"],
        "text files,",
        len(report["assets_and_engine"]),
        "asset/engine entries",
    )


if __name__ == "__main__":
    main()
