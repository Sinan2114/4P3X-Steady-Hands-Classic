# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Check the real local file in a browser, scriptless preview and older viewer."""

import os
import sys
from pathlib import Path

from browser_test import HTML, sync_playwright
from playwright.sync_api import expect


def check_view(browser, path, mode):
    page = browser.new_page(
        java_script_enabled=mode != "preview",
        viewport={"width": 320, "height": 568},
        is_mobile=True,
        has_touch=True,
        offline=True,
    )
    errors = []
    requests = []
    page.on("pageerror", lambda issue: errors.append(str(issue)))
    page.on("request", lambda req: requests.append(req.url.split(":")[0]))
    if mode == "older":
        page.add_init_script("delete HTMLDialogElement.prototype.showModal")
    if mode == "canvas":
        page.add_init_script("delete CanvasRenderingContext2D.prototype.roundRect")
    try:
        page.goto(path.as_uri())
        if mode != "game":
            expect(page.locator("#start")).to_contain_text("Downloads")
            expect(page.locator("#start")).to_contain_text("extract it first")
            expect(page.locator("[data-a=play]")).to_have_count(0)
        else:
            expect(page.locator("#start")).to_have_count(0)
            page.locator("[data-a=help]").tap()
            page.locator("summary").tap()
            text = page.locator("details pre").inner_text()
            assert "Three.js" in text and "The MIT License" in text
            assert text.count("SIL OPEN FONT LICENSE") >= 2
            assert page.locator("dialog").evaluate("el => el.scrollWidth <= el.clientWidth + 1")
            page.keyboard.press("Escape")
            expect(page.locator("[data-a=play]")).to_be_visible()
        assert not errors and set(requests) == {"file"}, (errors, requests)
    finally:
        page.close()


if __name__ == "__main__":
    path = Path(sys.argv[1]).resolve(strict=True) if len(sys.argv) > 1 else HTML
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
        try:
            for mode in ["preview", "older", "canvas", "game"]:
                check_view(browser, path, mode)
                print("PASS", mode, browser.version)
        finally:
            browser.close()
