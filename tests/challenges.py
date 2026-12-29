#!/usr/bin/env python3
# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Exercise invitations, daily rotation, old saves, score exports and guest isolation offline."""

import json
from pathlib import Path

from browser_test import HTML, SCRIPT_BEFORE_BOOT, start, sync_playwright, tap
from playwright.sync_api import expect
from resilience import FIXTURE, KEY, read

BOOK = KEY + ".challenges.1"
SITE = "https://kyzelkreates.github.io/4P3X-Steady-Hands-Classic/#"


def check_calendar(page):
    probe = """
    const ids = new Set(), worlds = new Set();
    for (let i=0; i<2000; ++i) {
        const day = new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
        const result = parseChallenge('daily=' + day);
        ids.add(result.id);
        if (i < 200) worlds.add(worldOf(result.id));
        if (result.level !== 1 || result.date !== day) throw Error(day);
        for (let level = 0; level < 5; ++level) {
            const other = parseChallenge('play=' + i + '.' + level);
            if (other.id !== i || other.level !== level) throw Error('Wrong invitation');
        }
    }
    for (const bad of ['play=00.0','play=2.-1','play=2000.2','play=1.4?text','daily=2026-02-29',
                        'daily=2026-04-31','daily=1999-01-01','daily=<bad>']) {
        if (parseChallenge(bad)) throw Error(bad);
    }
    return [ids.size, worlds.size];
    })()"""
    assert page.evaluate(SCRIPT_BEFORE_BOOT + "\n" + probe) == [2000, 200]
    # The probe runs in an independent closure. Reload before UI actions.
    page.reload()


def go(page, code):
    page.goto(HTML.as_uri() + "#" + code)
    page.locator("dialog[open]").wait_for()


def leave(page):
    tap(page, "pause")
    tap(page, "home")


def check_invites(page):
    page.evaluate("([k,v])=>localStorage.setItem(k,JSON.stringify(v))", [KEY, FIXTURE])
    page.reload()
    before = read(page)
    tap(page, "records")
    tap(page, "scorecard")
    preview = page.locator("img#ticketArt")
    expect(preview).to_be_visible()
    assert preview.get_attribute("src").startswith("blob:")
    with page.expect_download() as image:
        tap(page, "saveCard")
    png = Path(image.value.path()).read_bytes()
    assert png[:8] == b"\x89PNG\r\n\x1a\n" and len(png) > 20000
    assert int.from_bytes(png[16:20], "big") == 1080
    assert int.from_bytes(png[20:24], "big") == 1350
    tap(page, "close")
    tap(page, "challenges")
    tap(page, "invite")
    expect(page.locator("#inviteLink")).to_have_value(SITE + "play=0.1")
    tap(page, "copyLink")
    expect(page.locator("#inviteNote")).to_contain_text("cop", ignore_case=True)
    tap(page, "close")
    go(page, "play=1999.4")
    expect(page.locator(".ticket")).to_contain_text("Nightmare")
    tap(page, "accept")
    expect(page.locator("#play header")).to_contain_text("200")
    page.goto(HTML.as_uri() + "#daily=2028-02-29")
    expect(page.locator("#play header")).to_contain_text("200")
    leave(page)
    assert read(page) == before
    expect(page.locator("#inviteLink")).to_have_value(SITE + "daily=2028-02-29")
    tap(page, "accept")
    expect(page.locator("#play header")).to_contain_text("DAILY")
    leave(page)
    tap(page, "records")
    expect(page.locator("dialog")).to_contain_text("29 Feb 2028")
    tap(page, "close")
    go(page, "play=10000.0")
    expect(page.locator("dialog")).to_contain_text("Invalid invitation")
    tap(page, "close")
    assert read(page) == before
    rows = page.evaluate("k=>JSON.parse(localStorage.getItem(k))", BOOK)
    assert [row[0] for row in rows] == ["play=1999.4", "daily=2028-02-29"]
    # Simulate another tab writing between the preview and accepting.
    go(page, "play=8.1")
    page.evaluate("k=>localStorage.setItem(k,'[]')", BOOK)
    tap(page, "accept")
    tap(page, "pause")
    expect(page.locator("dialog")).to_contain_text("Session only")
    assert page.evaluate("k=>localStorage.getItem(k)", BOOK) == "[]"
    tap(page, "home")
    assert read(page) == before


def check_guests(page):
    before = read(page)
    tap(page, "challenges")
    tap(page, "community")
    expect(page.locator("#guestWorld option")).to_have_count(3)
    with page.expect_download() as example:
        tap(page, "guestExport")
    sample = Path(example.value.path()).read_bytes()
    assert json.loads(sample)["42"]["name"] == "Lantern Harbour"
    page.set_input_files("#guestPicker", dict(name="bad.json", mimeType="application/json", buffer=b'{"0":{}}'))
    expect(page.locator("#guestNotice")).to_contain_text("No changes")
    tap(page, "guestPlay")
    expect(page.locator("#play header")).to_contain_text("Nell")
    leave(page)
    assert read(page) == before


if __name__ == "__main__":
    with sync_playwright() as driver:
        browser, context, page, errors, requests = start(driver, viewport=(360, 740))
        try:
            check_calendar(page)
            check_invites(page)
            check_guests(page)
            assert not errors and not requests, (errors, requests)
            print("PASS rotation, 10000 invitations, PNG, history, save conflicts and guest isolation")
        finally:
            context.close()
            browser.close()
