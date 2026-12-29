#!/usr/bin/env python3
# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Create and validate local Classic world overrides. Slot 0 is the tutorial."""

import argparse
import json
import re
import unicodedata
from pathlib import Path

MAX_BYTES = 8 * 1024 * 1024


def label(value, limit=96):
    """Keep visible Unicode text, rejecting markup, format controls and invalid UTF-8."""
    return (
        isinstance(value, str)
        and 1 <= len(value) <= limit
        and value == value.strip()
        and all(
            c not in "<>&" and unicodedata.category(c) not in {"Cc", "Cf", "Cs", "Zl", "Zp"}
            for c in value
        )
    )


def validate(data):
    """Return canonical, independently owned data in the same order as RC1 templates."""
    if not isinstance(data, dict) or len(data) > 199:
        raise ValueError("Expected a mapping of world slots 1–199")
    for key in data:
        if not isinstance(key, str) or not re.fullmatch(r"[1-9][0-9]{0,2}", key) or int(key) > 199:
            raise ValueError("World slots are 1–199 without leading zeros")
    result = {}
    for key in sorted(data, key=int):
        row = data[key]
        if (
            not isinstance(row, dict)
            or set(row) != {"name", "characters"}
            or not label(row["name"], 36)
        ):
            raise ValueError(f"World {key} needs a name of 1–36 characters and a character list")
        characters = row["characters"]
        if not isinstance(characters, list) or len(characters) != 10:
            raise ValueError(f"World {key} needs exactly ten characters")
        members = []
        for position, character in enumerate(characters, 1):
            context = f"World {key}, character {position}"
            if not isinstance(character, dict) or set(character) != {"name", "theme", "parts"}:
                raise ValueError(f"{context} needs only name, theme and parts")
            if not label(character["name"], 35) or not label(character["theme"], 40):
                raise ValueError(f"{context} has an invalid name or theme")
            parts = character["parts"]
            if (
                not isinstance(parts, list)
                or len(parts) != 10
                or not all(label(v, 35) for v in parts)
            ):
                raise ValueError(f"{context} needs exactly ten part names of 1–35 characters each")
            members.append(
                dict(name=character["name"], theme=character["theme"], parts=list(parts))
            )
        result[key] = dict(name=row["name"], characters=members)
    return result


def unique_pairs(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate object key in JSON")
        result[key] = value
    return result


def load_pack(path):
    path = Path(path)
    if path.suffix.lower() != ".json" or path.is_symlink() or not path.is_file():
        raise ValueError("Choose a regular .json file")
    with path.open("rb") as stream:
        raw = stream.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("World pack exceeds 8 MiB")
    try:
        return validate(json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique_pairs))
    except RecursionError as exc:
        raise ValueError("World pack nesting is too deep") from exc


def template(slot):
    return validate(
        {
            str(slot): {
                "name": "Workshop challenge",
                "characters": [
                    dict(
                        name=f"Maker {i + 1}",
                        theme="Workshop",
                        parts=[f"Component {j + 1}" for j in range(10)],
                    )
                    for i in range(10)
                ],
            }
        }
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["template", "validate"])
    parser.add_argument("path", type=Path)
    parser.add_argument("--slot")
    args = parser.parse_args()
    try:
        if args.command == "template":
            if args.path.suffix.lower() != ".json":
                raise ValueError("Template filename must end in .json")
            data = template(1 if args.slot is None else args.slot)
            with args.path.open("x", encoding="utf-8", newline="\n") as stream:
                json.dump(data, stream, indent=2, ensure_ascii=False)
                stream.write("\n")
        else:
            if args.slot is not None:
                raise ValueError("--slot applies only to template creation")
            print("Valid world overrides:", len(load_pack(args.path)))
    except (ValueError, OSError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
