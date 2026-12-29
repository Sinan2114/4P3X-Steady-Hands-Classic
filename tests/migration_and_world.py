# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Check a fixed, synthetic v1-derived fixture and an independent custom pack."""

import hashlib
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from browser_test import start, sync_playwright, tap

from build import DEFAULT_OUTPUT, SAVE_KEY, build, dump
from tools.worlds import template, validate


def upload(page, contents):
    page.set_input_files(
        "#restore", dict(name="classic.json", mimeType="application/json", buffer=contents)
    )


def saved(page, key):
    return page.evaluate("(key) => JSON.parse(localStorage.getItem(key))", key)


def main():
    with sync_playwright() as playwright, tempfile.TemporaryDirectory() as directory:
        dest = Path(directory).resolve()
        world = template(42)
        parts = world["42"]["characters"][0]["parts"]
        # Previously stampLetters failed on part names without A–Z.
        parts[:3] = ["1234", "歯車", "L’été"]
        pack = dest / "world.json"
        pack.write_text(json.dumps(world, sort_keys=True), encoding="utf-8")
        out = dest / "custom.html"
        build(out, world_pack=pack)
        encoded = dump(validate(world)).encode("utf-8")
        tag = hashlib.sha256(encoded).hexdigest()[:12]
        custom_key = f"{SAVE_KEY}.{tag}"
        fixture = (ROOT / "tests/v1-fixture.json").read_bytes()
        original = json.loads(fixture)
        assert original["version"] == 1 and original["boards"]["0-1-1"]["points"] == [100, 0]

        browser, context, page, errors, network = start(playwright)
        try:
            page.on("dialog", lambda dialog: dialog.accept())
            tap(page, "settings")
            upload(page, fixture)
            page.locator("#modal").wait_for(state="hidden")
            tap(page, "play")
            assert "1/10" in page.inner_text("#scores")
            classic = saved(page, SAVE_KEY)
            assert classic["boards"] == original["boards"] and classic["pack"] == "classic"

            page.goto(out.as_uri())
            tap(page, "world")
            page.select_option("#world", "42")
            assert "Workshop challenge" in page.locator("#world option:checked").text_content()
            tap(page, "pick420")
            tap(page, "play")
            body = page.inner_text("body")
            assert "Maker 1" in body and "WORKSHOP CHALLENGE" in body.upper()
            tap(page, "list")
            entries = page.locator('#modal [data-a^="piece"]').all_text_contents()
            assert len(entries) == 10 and all(label in row for label, row in zip(parts, entries)), (
                entries
            )
            custom = saved(page, custom_key)
            assert custom["pack"] == tag and custom["id"] == 420
            assert "0-1-1" not in custom["boards"] and "420-1-1" in custom["boards"]

            # An explicitly tagged save from another pack must be rejected in both directions.
            for url, key, previous, other in [
                (DEFAULT_OUTPUT.as_uri(), SAVE_KEY, classic, custom),
                (out.as_uri(), custom_key, custom, classic),
            ]:
                page.goto(url)
                tap(page, "settings")
                upload(page, json.dumps(other).encode("utf-8"))
                page.locator("#notice").filter(has_text="different world pack").wait_for()
                assert saved(page, key) == previous
            assert not errors and not network, (errors, network)
        finally:
            context.close()
            browser.close()

    report = dict(
        v1_fixture_import="pass",
        completed_piece_preserved=True,
        custom_slot_42="pass",
        ten_custom_parts=True,
        numeric_and_unicode_labels=True,
        custom_save_key_isolated=True,
        wrong_pack_imports_rejected=2,
        external_requests=network,
        errors=errors,
    )
    qa = ROOT / "qa"
    qa.mkdir(exist_ok=True)
    (qa / "migration-world.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("PASS v1 fixture, custom world, Unicode part names and bidirectional save isolation")


if __name__ == "__main__":
    main()
