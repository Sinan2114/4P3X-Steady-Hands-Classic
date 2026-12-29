#!/usr/bin/env python3
# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Exercise the shipped controls offline, including real Chromium touch cancellation."""

import argparse
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "dist" / "SteadyHands-2.0.0.html"
SIZES = (
    (240, 480),
    (280, 600),
    (320, 480),
    (320, 568),
    (360, 450),
    (360, 640),
    (428, 790),
    (500, 500),
    (600, 800),
    (360, 280),
    (480, 320),
    (560, 320),
    (640, 360),
    (667, 375),
    (844, 390),
    (1024, 600),
    (1200, 375),
    (1366, 768),
)


def action(page, key):
    return page.locator(f'[data-a="{key}"]').first


def check_layout(page, state):
    for width, height in SIZES:
        page.set_viewport_size(dict(width=width, height=height))
        page.evaluate(
            "() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"
        )
        errors = page.evaluate("""() => {
          const problems = [];
          for (const e of document.querySelectorAll(
            'main,.case,.panel,button,header,footer,#stage,#deck,#pad,#controls,#scores,#hint,#caption'
          )) {
            const b = e.getBoundingClientRect();
            if (!b.width) continue;
            const outside = b.left < -1 || b.top < -1 ||
              b.right > innerWidth + 1 || b.bottom > innerHeight + 1;
            const clipped = (e.clientWidth && e.scrollWidth > e.clientWidth + 1) ||
              (e.clientHeight && e.scrollHeight > e.clientHeight + 1);
            if (outside || clipped) problems.push(e.id || e.dataset.a || e.className || e.tagName);
          }
          return problems;
        }""")
        assert not errors, (state, width, height, errors)
    page.set_viewport_size(dict(width=390, height=820))


def middle(locator):
    box = locator.bounding_box()
    return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2


def drag(page, dx, dy):
    x, y = middle(page.locator("#stage"))
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + dx, y + dy, steps=5)
    page.mouse.up()


def check_controls(page):
    keys = page.keyboard
    modal, stage = page.locator("dialog"), page.locator("#stage")
    op, nub = page.locator("#operate"), page.locator("#nub")
    action(page, "players").tap()
    check_layout(page, "home")
    action(page, "settings").tap()
    for setting in ("motion", "flat"):
        page.check(f'[data-pref="{setting}"]')
    keys.press("Escape")
    expect(modal).not_to_be_visible()
    expect(action(page, "settings")).to_be_focused()
    action(page, "play").tap()
    check_layout(page, "board")
    expect(action(page, "piece0")).to_be_focused()
    keys.press("Enter")
    expect(stage).to_be_focused()
    check_layout(page, "aim")
    for key, state in (("fine", "true"), ("zoom", "true"), ("sound", "false")):
        button = action(page, key)
        button.tap()
        expect(button).to_have_attribute("aria-pressed", state)
        expect(stage).to_be_focused()

    # A long key press must neither open and close Pause nor open a second screen.
    keys.down("Escape")
    keys.down("Escape")
    keys.up("Escape")
    expect(modal).to_be_visible()
    keys.press("Escape")
    expect(modal).not_to_be_visible()
    expect(stage).to_be_focused()

    # Chromium delivers real pointer events, capture transitions and compatibility clicks.
    cdp = page.context.new_cdp_session(page)

    def touch(event, *points):
        cdp.send(
            "Input.dispatchTouchEvent",
            {
                "type": "touch" + event,
                "touchPoints": [dict(x=x, y=y, id=i) for i, (x, y) in enumerate(points)],
            },
        )

    x, y = middle(page.locator("#pad"))
    a, b = middle(op)
    touch("Start", (x, y))
    touch("Move", (x + 35, y))
    assert nub.evaluate("e => new DOMMatrix(getComputedStyle(e).transform).m41") > 0
    touch("Start", (x + 35, y), (a, b))
    touch("Cancel")
    assert not nub.evaluate("e => e.style.transform")
    expect(op).to_have_text("Lower")
    touch("Start", (a, b))
    touch("Cancel")
    expect(op).to_have_text("Lower")
    cdp.detach()

    # Releasing outside the operation target or moving focus with Tab must cancel.
    page.mouse.move(a, b)
    page.mouse.down()
    page.mouse.move(a - 130, b)
    page.mouse.up()
    expect(op).to_have_text("Lower")
    keys.down("Space")
    keys.press("Tab")
    keys.up("Space")
    expect(op).to_have_text("Lower")
    keys.down("ArrowLeft")
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    keys.up("ArrowLeft")
    expect(modal).to_be_visible()
    action(page, "home").tap()

    # Start a clean, reproducible attempt. The cancelled taps must have scored nothing.
    action(page, "play").tap()
    expect(page.locator("#scores")).to_contain_text("0/10")
    expect(page.locator(".digits.active")).to_contain_text("P1")
    action(page, "piece0").tap()
    expect(action(page, "zoom")).to_have_attribute("aria-pressed", "false")
    drag(page, -95, 42)
    expect(op).to_have_class("main green")
    action(page, "fine").click()
    keys.down("Space")
    keys.down("Space")
    keys.press("Enter")
    expect(op).to_have_text("Lower")
    keys.up("Space")
    expect(op).to_have_text("Grip")
    action(page, "fine").click()
    drag(page, -20, 9)
    expect(op).to_have_class("main green")
    op.focus()
    keys.press("Enter")
    expect(op).to_have_text("Lift")
    drag(page, 20, -9)
    expect(op).to_have_class("main green")
    op.tap()
    expect(page.locator("#scores")).to_contain_text("1/10")
    expect(action(page, "piece1")).to_be_focused()
    expect(page.locator(".digits.active")).to_contain_text("P2")
    assert stage.get_attribute("aria-describedby") is None


def check_pressure(page):
    # Pace this trial independently of host load. Simulate 10 fps so neither
    # wind nor a real scheduling stall can change the grip while we send input.
    page.evaluate("localStorage.clear()")
    t = datetime.now(timezone.utc)
    page.clock.install(time=t)
    page.clock.pause_at(t + timedelta(minutes=1))
    page.reload()

    def advance(frames):
        for _ in range(frames):
            page.clock.fast_forward(100)

    action(page, "play").tap()
    action(page, "piece0").tap()
    op = page.locator("#operate")
    advance(4)
    expect(op).to_be_enabled()
    # A single 350 ms rendering stall must not drop pointer ownership.
    pointer = page.mouse
    pointer.move(230, 300)
    pointer.down()
    pointer.move(185, 320)
    page.clock.fast_forward(350)
    pointer.move(135, 342)
    pointer.up()
    advance(1)
    expect(op).to_have_class("main green")
    keys = page.keyboard
    keys.press("Space")
    advance(9)
    expect(op).to_have_text("Grip")
    drag(page, -20, 9)
    advance(1)
    expect(op).to_have_class("main green")
    keys.down("Space")
    advance(1)
    expect(page.locator("#hint")).to_contain_text("Pressure")
    keys.press("Escape")
    keys.up("Space")
    expect(page.locator("dialog")).to_be_visible()
    keys.press("Escape")
    expect(op).to_have_text("Grip")
    keys.down("Space")
    advance(14)
    expect(page.locator("#deck")).to_contain_text("Too much pressure")
    keys.up("Space")
    expect(page.locator("#scores")).to_contain_text("0/10")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", type=Path, default=HTML)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM") or None,
            args=[
                "--disable-gpu",
                "--disable-software-rasterizer",
                "--disable-accelerated-2d-canvas",
            ],
        )
        page = browser.new_page(
            has_touch=True,
            is_mobile=True,
            offline=True,
            viewport=dict(width=390, height=820),
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)[:300]))
        page.goto(args.html.resolve().as_uri())
        page.evaluate("document.fonts.ready")
        check_controls(page)
        check_pressure(page)
        assert not errors, errors
        print(
            f"PASS on Chromium {browser.version} · {len(SIZES)} sizes × 3 screens · "
            "multi-touch cancellation, keyboard, focus, pause, drag, scoring, fragile pressure"
        )
        browser.close()


if __name__ == "__main__":
    main()
