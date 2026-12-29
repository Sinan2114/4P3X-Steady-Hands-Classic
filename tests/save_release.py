# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Exercise save status changes while a dialog is already open."""

import json

from browser_test import HTML, start, sync_playwright, tap
from playwright.sync_api import expect
from resilience import FIXTURE, read, upload


def stale_pause(page, context):
    tap(page, "players")
    tap(page, "play")
    tap(page, "pause")
    initial = json.loads(read(page))
    assert initial["players"] == 2
    expect(page.locator("#modal [data-a=home]")).to_have_text("Save and exit")

    peer = context.new_page()
    peer.goto(HTML.as_uri())
    tap(peer, "next")
    updated = json.loads(read(peer))
    assert updated["id"] == 10
    expect(page.locator("#modal [data-session]")).to_be_visible()
    expect(page.locator("#modal [data-saved]")).to_be_hidden()
    expect(page.locator("#modal [data-a=home]")).to_have_text("Title screen")
    with page.expect_download() as download:
        tap(page, "export")
    assert json.loads(download.value.path().read_bytes()) == initial
    assert json.loads(read(page)) == updated
    peer.close()
    page.reload()
    expect(page.locator("[data-a=world]")).to_contain_text("WORLD 002")
    expect(page.locator("[data-a=players]")).to_have_text("2 players")


def preference_during_import(page):
    tap(page, "settings")
    page.evaluate("""()=>{
      const original=File.prototype.text;
      File.prototype.text=function(){
        return new Promise(resolve=>{window.finishReading=()=>resolve(original.call(this))})
      }
    }""")
    page.once("dialog", lambda dialog: dialog.accept())
    upload(page, FIXTURE)
    page.check("[data-pref=motion]")
    page.evaluate("finishReading()")
    expect(page.locator("#notice")).to_contain_text("Nothing was replaced")
    expect(page.locator("#modal [data-session]")).to_be_hidden()
    page.uncheck("[data-pref=motion]")
    page.reload()
    tap(page, "settings")
    expect(page.locator("[data-pref=motion]")).not_to_be_checked()
    assert json.loads(read(page))["id"] == 10


def quota_during_settings(page):
    before = read(page)
    page.evaluate("""()=>{
      Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}
    }""")
    page.check("[data-pref=motion]")
    expect(page.locator("#modal [data-session]")).to_be_visible()
    expect(page.locator("#modal [data-saved]")).to_be_hidden()
    with page.expect_download() as download:
        tap(page, "export")
    assert json.loads(download.value.path().read_bytes())["pref"]["motion"] == 2
    assert read(page) == before


if __name__ == "__main__":
    with sync_playwright() as p:
        browser, context, page, errors, network = start(p)
        try:
            stale_pause(page, context)
            preference_during_import(page)
            quota_during_settings(page)
            assert not errors and not network, (errors, network)
            print("PASS paused tab export, settings import race, reload and quota recovery")
        finally:
            context.close()
            browser.close()
