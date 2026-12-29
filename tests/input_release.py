# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Reproduce target overlap and focus loss in a compact offline phone window."""

from browser_test import start, sync_playwright, tap
from controls_test import action, middle
from playwright.sync_api import expect


def compact_board(page):
    tap(page, "players")
    expect(action(page, "records")).to_be_in_viewport(ratio=1)
    tap(page, "settings")
    page.check("[data-pref=flat]")
    tap(page, "close")
    expect(action(page, "settings")).to_be_focused()
    tap(page, "world")
    expect(page.locator("#patients [aria-current=true]")).to_have_count(1)
    tap(page, "pick0")
    expect(action(page, "world")).to_be_focused()
    tap(page, "play")

    # Smallest board targets overlap. Tap the actual coordinates, so automation
    # cannot scroll the target or silently choose a different point to activate.
    for index in range(10):
        spot = action(page, f"piece{index}")
        label = spot.get_attribute("aria-label")
        x, y = middle(spot)
        page.touchscreen.tap(x, y)
        expect(page.locator("#caption")).to_contain_text(label)
        expect(page.locator("#operate")).to_be_in_viewport(ratio=1)
        tap(page, "pause")
        tap(page, "home")
        tap(page, "play")

    # Explicit keyboard choices must be independent of touch hit testing.
    first = action(page, "piece0")
    name = first.get_attribute("aria-label")
    first.focus()
    page.keyboard.press("Enter")
    expect(page.locator("#caption")).to_contain_text(name)
    expect(page.locator("#scores")).to_contain_text("0/10")


if __name__ == "__main__":
    with sync_playwright() as driver:
        browser, context, page, errors, requests = start(driver, viewport=(320, 320))
        try:
            page.evaluate("document.fonts.ready")
            compact_board(page)
            assert not errors and not requests, (errors, requests)
            print("PASS 10 compact touch centres, keyboard selection and menu focus recovery")
        finally:
            context.close()
            browser.close()
