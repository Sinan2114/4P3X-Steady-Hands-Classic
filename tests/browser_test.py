#!/usr/bin/env python3
# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Offline regression suite. Run from any directory. Set CHROMIUM for a local executable."""

import argparse
import base64
import hashlib
import json
import os
import re
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "dist/SteadyHands-2.1.0.html"
SCRIPT = (ROOT / "dist/check.js").read_text(encoding="utf-8")
PREFIX = SCRIPT[: SCRIPT.index("// src/game/05-menu.js")]
SCRIPT_BEFORE_BOOT = SCRIPT[: SCRIPT.rindex("\nhome();")]


def probe(page, name, prelude):
    # Each local probe executes in a fresh copy of the game closure.
    body = (
        (ROOT / "tests/browser" / f"{name}.js")
        .read_text(encoding="utf-8")
        .strip()
        .removesuffix(";")
    )
    return page.evaluate(prelude + "\nreturn (" + body + ")();\n})()")


def start(p, gl=False, viewport=(390, 820), record=None):
    args = [
        "--disable-dev-shm-usage",
        "--disable-gpu-compositing",
        "--disable-accelerated-2d-canvas",
    ] + (
        ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
        if gl
        else ["--disable-gpu", "--disable-software-rasterizer"]
    )
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM") or None, args=args)
    context = b.new_context(
        viewport={"width": viewport[0], "height": viewport[1]},
        is_mobile=True,
        has_touch=True,
        offline=True,
        accept_downloads=True,
        **({"record_video_dir": str(record)} if record else {}),
    )
    page = context.new_page()
    page.set_default_timeout(20000)
    errors = []
    requests = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on(
        "request",
        lambda r: requests.append(r.url)
        if r.url.startswith(("http:", "https:", "ws:", "wss:"))
        else None,
    )
    page.goto(HTML.as_uri(), timeout=60000)
    return b, context, page, errors, requests


def tap(g, a):
    g.locator('[data-a="' + a + '"]').first.tap()


def drag(g, x, y, X=230, Y=300):
    g.mouse.move(X, Y)
    g.mouse.down()
    g.mouse.move(X + x, Y + y, steps=6)
    g.wait_for_timeout(120)
    g.mouse.up()


def engine(g):
    return probe(g, "engine", PREFIX)


def effect_peaks(page):
    """Render each game effect independently without relying on a sound card."""
    return page.evaluate(
        PREFIX
        + """
        return (async () => {
          const peaks = {};
          for (const name of ['lower', 'grip', 'lift', 'win', 'miss', 'buzz', 'tap']) {
            ctx = new OfflineAudioContext(1, 22050, 44100);
            tone(name);
            const buffer = await ctx.startRendering();
            peaks[name] = buffer.getChannelData(0).reduce((peak, v) => Math.max(peak, Math.abs(v)), 0);
          }
          return peaks;
        })();
        })()
        """
    )


def ui_tests(g):
    tap(g, "world")
    assert g.locator("#world option").count() == 200
    g.select_option("#world", "199")
    tap(g, "pick1999")
    tap(g, "players")
    tap(g, "settings")
    g.select_option("#style", "Modern")
    tap(g, "close")
    tap(g, "play")
    tap(g, "piece9")
    g.wait_for_timeout(450)
    tap(g, "fine")
    tap(g, "zoom")
    a = g.locator("#pad").bounding_box()
    drag(g, 55, 0, a["x"] + 40, a["y"] + 40)
    assert not g.locator("#nub").evaluate("e=>e.style.transform")
    tap(g, "pause")
    tap(g, "home")
    g.reload()
    assert "WORLD 200" in g.inner_text("body")
    tap(g, "settings")
    g.set_input_files(
        "#restore", dict(name="bad.json", mimeType="application/json", buffer=b'{"version":1}')
    )
    g.wait_for_timeout(100)
    assert "Invalid Classic save" in g.inner_text("#notice")
    with g.expect_download() as d:
        tap(g, "export")
    g.on("dialog", lambda d: d.accept())
    g.set_input_files("#restore", d.value.path())
    g.wait_for_timeout(250)
    assert not g.locator("dialog").is_visible()
    g.evaluate("localStorage.clear()")
    g.reload()
    tap(g, "settings")
    g.check("[data-pref=motion]")
    tap(g, "close")
    tap(g, "play")
    tap(g, "piece0")
    assert g.locator("#stage").evaluate("e=>e===document.activeElement")
    g.wait_for_timeout(450)
    drag(g, -95, 42)
    g.tap("#operate")
    g.locator("#operate").filter(has_text="Grip").wait_for()
    drag(g, -20, 9)
    g.tap("#operate")
    g.locator("#operate").filter(has_text="Lift").wait_for()
    drag(g, 20, -9)
    g.tap("#operate")
    g.locator("[data-a=piece1]").wait_for()
    assert "1/10" in g.inner_text("#scores")
    tap(g, "piece1")
    g.wait_for_timeout(500)
    for w, h in [(320, 568), (360, 640), (390, 820), (740, 360), (844, 390), (1280, 720)]:
        g.set_viewport_size(dict(width=w, height=h))
        g.wait_for_timeout(120)
        outside = g.evaluate("""() => {
    const controls = Array.from(document.querySelectorAll('button,#pad,#hint'));
    return controls.filter(element => {
      const rect=element.getBoundingClientRect();
      return rect.bottom>innerHeight+1 || rect.x<0 || rect.right>innerWidth+1 || rect.y<0;
    }).map(element => element.textContent);
  }""")
        assert not outside, (w, h, outside)
    return dict(
        world_options=200,
        save_restore=True,
        invalid_import_rejected=True,
        real_pointer_lift=True,
        layout_viewports=6,
        keyboard_focus=True,
        joystick_release=True,
    )


def full(g):
    return probe(g, "full", SCRIPT_BEFORE_BOOT)


def safety(g):
    return probe(g, "safety", PREFIX)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--gl", action="store_true")
    parser.add_argument("--output", type=Path, default=ROOT / "qa/browser-results.json")
    a = parser.parse_args()
    html = HTML.read_text(encoding="utf-8")
    scripts = re.findall("<script>(.*?)</script>", html, re.S)
    assert (
        len(scripts) == 2
        and scripts[-1].strip() == SCRIPT.strip()
        and all(
            "sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() in html
            for s in scripts
        )
    )
    with sync_playwright() as p:
        b, c, g, errors, net = start(p, a.gl)
        result = {"csp_hashes": 2, "offline": True, "browser": b.version}
        if not a.gl:
            start_at = time.monotonic()
            result["engine"] = engine(g)
            print(result["engine"], flush=True)
            assert (
                (result["engine"]["geometry"], result["engine"]["art"], result["engine"]["worlds"])
                == (20000, 200, 200)
                and result["engine"]["ok"] == 2000
                and result["engine"]["buzz"] == 2000
                and not result["engine"]["fail"]
            )
            result["engine_seconds"] = round(time.monotonic() - start_at, 1)
            result["safety"] = safety(g)
            result["effect_peaks"] = effect_peaks(g)
            assert len(result["effect_peaks"]) == 7
            assert all(0 < peak < 1 for peak in result["effect_peaks"].values())
            result["ui"] = ui_tests(g)
            print(result["ui"], flush=True)
            g.evaluate("localStorage.clear()")
            g.reload()
        result["full_world_200"] = full(g)
        assert [x[0] for x in result["full_world_200"][0]] == ["buzz"] + ["win"] * 10
        assert result["full_world_200"][-1] == 0
        assert result["full_world_200"][1] == (not a.gl)
        result["external_requests"] = net
        result["browser_errors"] = errors
        assert not errors and not net, (errors, net)
        c.close()
        b.close()
    a.output.parent.mkdir(exist_ok=True)
    a.output.write_text(json.dumps(result, indent=2) + "\n")
    print("PASS", a.output, flush=True)


if __name__ == "__main__":
    main()
