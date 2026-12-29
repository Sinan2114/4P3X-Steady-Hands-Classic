#!/usr/bin/env python3
# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Package the offline game and verify a clean rebuild from its source archive."""

import argparse
import hashlib
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build

STEM = build.DEFAULT_OUTPUT.stem
SHORT = STEM
INVENTORY = "tools/release-files.txt"


def digest(payload):
    return hashlib.sha256(payload).hexdigest()


def manifest(files):
    lines = [digest(files[name]) + "  " + name + "\n" for name in sorted(files)]
    return "".join(lines).encode("utf-8")


def read_sources():
    """Only explicitly reviewed paths enter the ZIP. Reject indirect or ambiguous inputs."""
    files = {}
    seen = set()
    for name in build.read(INVENTORY).splitlines():
        path = Path(name)
        key = name.casefold()
        if (
            not path.parts
            or name != path.as_posix()
            or ".." in path.parts
            or path.is_absolute()
            or any(c in name for c in "\\:")
            or not name.isprintable()
            or key in seen
            or any(part.endswith((" ", ".")) for part in path.parts)
            or any(
                part in {".git", "__pycache__"} or part.startswith(".env")
                for part in key.split("/")
            )
            or path.parts[0].casefold() in {"dist", "qa", "media", "custom"}
            or "private" in key
            or path.name.casefold() == "sha256sums.txt"
            or path.name.casefold().startswith("steady-hands-classic-save")
            or key.endswith((".log", ".zip", ".save.json", ".pyc", ".mp3", ".mp4", ".webp"))
            or (key.startswith("assets/") and name not in build.PINS)
        ):
            raise ValueError(f"Invalid release input {name!r}")
        files[name] = build.local_path(name).read_bytes()
        seen.add(key)
    if INVENTORY not in files:
        raise ValueError("The source archive must include its inventory")
    files["SHA256SUMS.txt"] = manifest(files)
    return files


def write_zip(path, files):
    # Fixed metadata keeps repeated packs independent of file times and host permissions.
    with ZipFile(path, "x") as archive:
        for name, data in sorted(files.items()):
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, ZIP_DEFLATED, 9)
    with ZipFile(path) as archive:
        if archive.namelist() != sorted(files) or archive.testzip() is not None:
            raise ValueError(f"Archive check failed for {path.name}")
        for name, data in files.items():
            if archive.read(name) != data:
                raise ValueError(f"Archive differs at {name}")


def verify_rebuild(archive_path, game):
    with tempfile.TemporaryDirectory() as folder:
        # Only called on the archive just created from our own reviewed inventory.
        with ZipFile(archive_path) as archive:
            archive.extractall(folder)
        root = Path(folder) / STEM
        for tool in ("tools/check_source.py", "build.py", "tools/audit.py"):
            subprocess.run([sys.executable, tool], cwd=root, check=True)
        if (root / "dist" / build.DEFAULT_OUTPUT.name).read_bytes() != game:
            raise ValueError("Clean source rebuild differs from the tested HTML")


def package(destination):
    if not __debug__:
        raise ValueError("Enable Python assertions for release checks")
    game, script = build.make_html(build.VERSION, {})
    if build.DEFAULT_OUTPUT.read_bytes() != game:
        raise ValueError("Stale game. Build and retest before packaging")
    if build.DEFAULT_OUTPUT.with_name("check.js").read_bytes() != script:
        raise ValueError("Stale check.js. Build and retest before packaging")
    # A newly built but untested game must never inherit an older candidate's evidence.
    expected = build.read("docs/PLAYABLE.sha256").strip()
    if expected != digest(game) + "  " + SHORT + ".html":
        raise ValueError("Candidate digest differs from the tested game")
    sources = read_sources()
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() or destination.is_symlink():
        raise ValueError("Choose a new package directory")
    # Keep incomplete or rejected packages out of the requested release directory.
    with tempfile.TemporaryDirectory(dir=destination.parent) as folder:
        stage = Path(folder)
        html = stage / (SHORT + ".html")
        phone = stage / (SHORT + ".zip")
        source = stage / (STEM + "-Source.zip")
        html.write_bytes(game)
        write_zip(phone, {html.name: game})
        write_zip(source, {STEM + "/" + name: data for name, data in sources.items()})
        verify_rebuild(source, game)
        checksums = manifest({path.name: path.read_bytes() for path in (html, phone, source)})
        destination.mkdir()
        for path in (html, phone, source):
            path.rename(destination / path.name)
        (destination / "SHA256SUMS.txt").write_bytes(checksums)
    print(checksums.decode(), end="")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="New output directory")
    try:
        package(parser.parse_args().destination)
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))
