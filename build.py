#!/usr/bin/env python3
# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Pack Steady Hands Classic into one reproducible offline HTML file using Python 3.10+."""

import argparse
import base64
import hashlib
import json
import os
import re
import tempfile
from pathlib import Path

from tools.worlds import load_pack, unique_pairs

ROOT = Path(__file__).resolve().parent
VERSION = "2.1.1"
BRAND = "4P3X AI™ · © 2026 Kyzel Kreates™"
BANNER = f"/* {BRAND} */"
DEFAULT_OUTPUT = ROOT / "dist" / f"SteadyHands-{VERSION}.html"
SAVE_KEY = "4p3x.steadyhands.classic.1"
ENGINE = (
    "00-shared",
    "01-math",
    "02-geometry",
    "03-collision",
    "04-print-art",
    "05-characters",
    "06-piece-shapes",
    "07-worlds",
    "08-wardrobe",
    "09-patient-models",
    "10-materials",
    "12-tool-model",
    "13-board-renderer",
    "14-difficulty-joystick",
    "15-logo",
)
GAME = (
    "01-save",
    "02-session",
    "03-audio",
    "04-board-data",
    "05-menu",
    "06-lifecycle",
    "07-controls",
    "08-round",
    "09-render",
    "11-challenges",
    "12-share",
    "13-community",
    "14-social",
    "10-events",
)
# Pinned to the recovered Classic assets. This detects drift, without certifying origin or rights.
# For text, hash UTF-8 after normalising CRLF/CR to LF, as embedded in the page.
BARLOW_FONT = "assets/fonts/BarlowCondensed_700Bold_Italic.woff"
PINS = {
    BARLOW_FONT: "2580a87f6e8604d52eac95a3864d499b5374f42af981bd86b5331fa032bdd7f7",
    "assets/fonts/SpaceGrotesk_400Regular.woff": "fa3f0789d205adbb59e5d4c223ef0d23fc8fb22428660317fa718285853f6e8d",
    "assets/fonts/SpaceGrotesk_700Bold.woff": "26fff9f66fc8b18f7f20ab01d0868984da541ac2d511cf603089a800eda486e9",
    "assets/fonts/barlow-condensed-OFL.txt": "186d750eb496a4c17a76385f82be6aea2ac1cf2de074a811d63786cf374ea73f",
    "assets/fonts/space-grotesk-OFL.txt": "c6dec685825f73b18c20926fddc65e8315642e12986f15db0699170940a09efc",
    "vendor/three.js": "55337b268c843afd2ce8a6df7a94a3ed33d26540335e8a92ab3714f2983cd819",
}


def local_path(relative):
    path = ROOT / relative
    if path.is_symlink() or path.resolve() != path or not path.is_file():
        raise ValueError(f"Missing or indirect build input {relative}")
    return path


def read(relative):
    return local_path(relative).read_text(encoding="utf-8")


def pinned(relative):
    if relative not in PINS:
        raise ValueError(f"Unlisted asset {relative}")
    path = local_path(relative)
    data = read(relative).encode("utf-8") if path.suffix in {".txt", ".js"} else path.read_bytes()
    if hashlib.sha256(data).hexdigest() != PINS[relative]:
        raise ValueError(f"Asset integrity check failed for {relative}")
    return data


def enc(binary):
    return base64.b64encode(binary).decode("ascii")


def sha(text):
    return "sha256-" + enc(hashlib.sha256(text.encode("utf-8")).digest())


def dump(value):
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False, allow_nan=False).replace(
        "<", r"\u003c"
    )


def source_sections(folder, names):
    root = ROOT / "src" / folder
    wanted = [f"{name}.js" for name in names]
    if sorted(p.name for p in root.glob("*.js")) != sorted(wanted):
        raise ValueError(f"Unexpected source layout in src/{folder}. Check the module list.")
    sections = []
    for name in wanted:
        path = f"src/{folder}/{name}"
        # Keep one attribution in the bundle and searchable boundaries for debugging.
        source = read(path).removeprefix(f"// {BRAND}\n").strip()
        sections.append(f"// {path}\n{source}")
    return sections


def resources():
    assets = json.loads(read("data/asset-map.json"), object_pairs_hook=unique_pairs)
    expected = {
        "fontOrder": [
            "SpaceGrotesk_700Bold.woff",
            "BarlowCondensed_700Bold_Italic.woff",
            "SpaceGrotesk_400Regular.woff",
        ],
        "fontNoticeOrder": ["space-grotesk-OFL.txt", "barlow-condensed-OFL.txt"],
    }
    if assets != expected:
        raise ValueError("Asset manifest differs from the reviewed manifest")
    fonts = []
    for name in expected["fontOrder"]:
        family = "Head" if "Barlow" in name else "Deck"
        weight = 700 if "700" in name else 400
        url = enc(pinned("assets/fonts/" + name))
        fonts.append(
            f"@font-face{{font-family:{family};font-weight:{weight};src:url(data:font/woff;base64,{url})}}"
        )
    notices = ["assets/fonts/" + n for n in expected["fontNoticeOrder"]]
    credits = "\n".join(pinned(f).decode("utf-8") for f in notices)
    return "".join(fonts), credits


def game_data(custom):
    """Build an inert payload. The offline game never fetches data at runtime."""
    roster = read("data/roster.txt").splitlines()
    worlds = json.loads(read("data/worlds.json"), object_pairs_hook=unique_pairs)
    if len(roster) != 1990 or len(worlds) != 200:
        raise ValueError("Expected 1,990 roster entries and 200 worlds")
    for number, world in enumerate(worlds, 1):
        if set(world) != {"name", "light", "motif"} or not world["name"]:
            raise ValueError(f"Incomplete world {number}")
        if not re.fullmatch("#[a-fA-F0-9]{6}", world["light"]):
            raise ValueError(f"Invalid accent for world {number}")
    for number, row in enumerate(roster, 1):
        fields = row.split("|")
        parts = fields[-1].split(",")
        if len(fields) != 3 or not all(fields) or len(parts) != 10 or not all(parts):
            raise ValueError(f"Roster row {number} needs a name, theme and ten parts")
    profiles = json.loads(read("data/piece-shapes.json"))
    if len(profiles) != 124 or not all(
        len(profile) == 64 and all(type(radius) is int and 0 < radius < 1000 for radius in profile)
        for profile in profiles
    ):
        raise ValueError("Expected 124 outlines of 64 positive radii")
    key = SAVE_KEY
    if custom:
        key += "." + hashlib.sha256(dump(custom).encode("utf-8")).hexdigest()[:12]
    return dump(
        dict(
            roster=roster,
            worldMetadata=worlds,
            pieceProfiles=profiles,
            custom=custom,
            communityPacks=load_pack(ROOT / "data/community.json"),
            saveKey=key,
        )
    )


def game_script(version):
    """Build one closure with no binary assets or content tables in executable code."""
    engine = source_sections("engine", ENGINE)
    game = source_sections("game", GAME)
    lines = [
        BANNER,
        "(() => {",
        "'use strict';",
        "if (typeof document.getElementById('modal')?.showModal !== 'function') return;",
        "if (typeof window.CanvasRenderingContext2D?.prototype.roundRect !== 'function') return;",
        "const {roster, worldMetadata, pieceProfiles, custom, saveKey, communityPacks} =",
        "  JSON.parse(document.getElementById('classic-data').textContent);",
        *engine,
        *game,
        "})();",
    ]
    source = "\n".join(lines)
    if source.count("__CLASSIC_VERSION__") != 1:
        raise ValueError("Missing or ambiguous version marker")
    return source.replace("__CLASSIC_VERSION__", version)


def vendor_script():
    """The separately distributed notice must match the reviewed bundle exactly."""
    script = pinned("vendor/three.js").decode("utf-8")
    notice = read("vendor/three-MIT.txt")
    if not notice or not script.startswith("/*" + notice + "*/"):
        raise ValueError("Three.js notice differs from the bundled copy")
    return script, notice


def make_html(version, custom):
    fonts, credits = resources()
    payload = game_data(custom)
    code = game_script(version)
    three, notice = vendor_script()
    credits = (
        read("LICENSE")
        + "\nThe project licence does not grant trademark rights.\n"
        + "\nFonts\n"
        + credits
        + "\nThree.js\n"
        + notice
    )
    style = fonts + read("src/classic.css")
    if (
        any("</script" in section.lower() for section in (code, three, credits))
        or "</style" in style.lower()
    ):
        raise ValueError("Unexpected closing HTML tag inside a source section")
    policy = (
        f"default-src 'none';script-src '{sha(three)}' '{sha(code)}';style-src 'unsafe-inline';"
        "img-src data: blob:;font-src data:;media-src 'none';connect-src 'none';"
        "base-uri 'none';form-action 'none'"
    )
    html = (
        '<!doctype html><html lang="en-GB"><meta charset=utf-8>'
        f'<meta name="author" content="{BRAND}">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        f'<meta http-equiv="Content-Security-Policy" content="{policy}">'
        f"<title>4P3X Steady Hands™ • Classic Edition v{version}</title><style>{style}</style>"
        f'<body><main id="ui">{read("src/start.html")}</main><dialog id="modal"></dialog>'
        f'<script type="application/json" id="classic-data">{payload}</script>\n'
        f'<script type="text/plain" id="credits">{credits}</script>'
        f"<script>{three}</script>\n<script>{code}</script>\n</body></html>"
    )
    return html.encode("utf-8"), code.encode("utf-8")


def atomic_write(path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(payload)
        os.replace(temporary, path)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def build(out=DEFAULT_OUTPUT, version=VERSION, world_pack=None):
    if (
        not isinstance(version, str)
        or len(version) > 48
        or not re.fullmatch(
            r"[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*)?", version
        )
    ):
        raise ValueError("Use a dotted version such as 2.1.1")
    out = Path(out).absolute()
    if out.suffix.lower() != ".html" or out.is_symlink() or out.parent.resolve() != out.parent:
        raise ValueError("Choose a direct output path ending in .html")
    if out.is_relative_to(ROOT) and out.relative_to(ROOT).parts[0].lower() in {
        "src",
        "data",
        "assets",
        "vendor",
        "tools",
        "tests",
        ".github",
        ".git",
    }:
        raise ValueError("Output must be outside project inputs")
    if out.exists() and not out.is_file():
        raise ValueError("Choose a regular output file")
    if out.exists():
        title = f"<title>4P3X Steady Hands™ • Classic Edition v{version}</title>".encode("utf-8")
        with out.open("rb") as stream:
            if title not in stream.read(1024):
                raise ValueError("Refusing to replace an unrelated HTML file or another version")
    if out != DEFAULT_OUTPUT and str(out).casefold() == str(DEFAULT_OUTPUT).casefold():
        raise ValueError("Choose a distinct output filename")
    custom = load_pack(
        world_pack if world_pack is not None else local_path("data/customisations.json")
    )
    if world_pack is not None and not custom:
        raise ValueError("Choose a world pack with at least one override")
    if out == DEFAULT_OUTPUT and (custom or version != VERSION):
        raise ValueError("Use --output custom/index.html to keep the standard build intact")
    js = out.parent / "check.js"
    if out == DEFAULT_OUTPUT and (js.is_symlink() or (js.exists() and not js.is_file())):
        raise ValueError("Invalid test script output")
    if out == DEFAULT_OUTPUT and js.exists():
        with js.open("rb") as prior:
            first = prior.readline(160).rstrip()
        if first != BANNER.encode("utf-8"):
            raise ValueError("Refusing to overwrite an unrelated check.js")
    html, code = make_html(version, custom)
    if out == DEFAULT_OUTPUT:
        atomic_write(js, code)
    atomic_write(out, html)
    return hashlib.sha256(html).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--version", default=VERSION)
    parser.add_argument("--world-pack", type=Path)
    args = parser.parse_args()
    try:
        print(build(args.output, args.version, args.world_pack), args.output)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
