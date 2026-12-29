# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Offline regressions for the last turn, replay and import races."""

import json
from datetime import datetime, timedelta, timezone

from browser_test import ROOT, start, sync_playwright, tap
from playwright.sync_api import expect
from resilience import FIXTURE, KEY, read, upload


def run(g):
    # The first piece is worth 100. The other nine total 1,900 points.
    board = dict(FIXTURE["boards"]["0-1-1"], owners=[0] + [1] * 9, points=[1900, 0])
    seed = dict(FIXTURE, boards={"0-1-1": board}, pref=dict(FIXTURE["pref"], motion=2, flat=True))
    g.evaluate("([key,x])=>localStorage.setItem(key,JSON.stringify(x))", [KEY, seed])
    now = datetime.now(timezone.utc)
    g.clock.install(time=now)
    g.clock.pause_at(now + timedelta(minutes=1))
    g.reload()

    def advance(frames):
        for _ in range(frames):
            g.clock.fast_forward(100)

    def drag(dx, dy):
        g.mouse.move(230, 300)
        g.mouse.down()
        g.mouse.move(230 + dx, 300 + dy, steps=4)
        g.mouse.up()
        advance(1)

    tap(g, "play")
    tap(g, "piece0")
    advance(4)
    op = g.locator("#operate")
    for (x, y), name, frames in [
        ((-95, 42), "Lower", 10),
        ((-20, 9), "Grip", 5),
        ((20, -9), "Lift", 11),
    ]:
        drag(x, y)
        expect(op).to_have_text(name)
        expect(op).to_have_class("main green")
        op.tap()
        advance(frames)
    expect(g.locator("#scores")).to_contain_text("10/10")
    assert not g.locator("dialog").is_visible()
    # Interrupt the final animation before the ordinary 1.2 second timer fires.
    g.evaluate("window.dispatchEvent(new Event('pagehide'))")
    advance(16)
    expect(g.locator("[data-a=advance]")).to_be_focused()
    done = json.loads(read(g))
    assert done["wins"] == done["clean"] == 1
    assert done["boards"]["0-1-1"]["best"] == 2000
    tap(g, "replay")
    replay = json.loads(read(g))
    row = replay["boards"]["0-1-1"]
    assert row["points"] == [0, 0] and row["owners"] == [0] * 10
    assert replay["wins"] == 1 and row["best"] == 2000 and row["cleared"]
    g.reload()
    tap(g, "records")
    expect(g.locator("#modal .stats")).to_contain_text("2000")
    tap(g, "close")
    tap(g, "settings")
    g.evaluate("""()=>{
      const orig=File.prototype.text;
      File.prototype.text=function(){
        return new Promise(resolve=>{window.completeRead=async()=>resolve(await orig.call(this))})
      }
    }""")
    g.on("dialog", lambda d: d.accept())
    upload(g, FIXTURE)
    changed = dict(replay, id=10)
    g.evaluate("([key,x])=>localStorage.setItem(key,JSON.stringify(x))", [KEY, changed])
    g.evaluate("completeRead()")
    expect(g.locator("#notice")).to_contain_text("Nothing was replaced")
    assert json.loads(read(g)) == changed
    tap(g, "close")
    tap(g, "play")
    tap(g, "pause")
    expect(g.locator("#modal")).to_contain_text("Session only")
    expect(g.locator("#modal [data-a=export]")).to_be_visible()
    with g.expect_download() as download:
        tap(g, "export")
    assert json.loads(download.value.path().read_bytes()) == replay
    assert json.loads(read(g)) == changed


if __name__ == "__main__":
    with sync_playwright() as p:
        browser, context, page, errors, requests = start(p)
        try:
            run(page)
            assert not errors and not requests, (errors, requests)
            report = dict(
                browser=browser.version,
                final_pagehide="pass",
                advance_focus=True,
                replay_best_preserved=True,
                duplicate_award=False,
                intervening_save_preserved=True,
                session_only_pause_export=True,
                browser_errors=errors,
                external_requests=requests,
            )
            (ROOT / "qa").mkdir(exist_ok=True)
            (ROOT / "qa/rounds.json").write_text(
                json.dumps(report, indent=2) + "\n", encoding="utf-8"
            )
            print("PASS", report)
        finally:
            context.close()
            browser.close()
