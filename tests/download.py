# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Offline reload test for the default build or an explicit HTML path."""

import hashlib
import json
import sys
from pathlib import Path

import browser_test as bt

if len(sys.argv) > 1:
    bt.HTML = Path(sys.argv[1]).resolve(strict=True)
with bt.sync_playwright() as p:
    b, c, g, errors, net = bt.start(p, False, (360, 640))
    try:
        bt.tap(g, "settings")
        g.check("[data-pref=motion]")
        bt.tap(g, "close")
        bt.tap(g, "play")
        bt.tap(g, "piece0")
        for dx, dy, label in [(-95, 42, "Lower"), (-20, 9, "Grip"), (20, -9, "Lift")]:
            g.locator("#operate").filter(has_text=label).wait_for()
            bt.drag(g, dx, dy, 210, 236)
            button = g.locator("#operate.green").filter(has_text=label)
            button.wait_for()
            button.tap()
        g.locator("[data-a=piece1]").wait_for()
        assert "1/10" in g.inner_text("#scores")
        g.reload()
        assert "1/10" in g.inner_text("body")
        bt.tap(g, "play")
        assert g.locator("#spots button").count() == 9
        assert not net and not errors, (net, errors)
        details = {
            "browser": b.version,
            "file": bt.HTML.name,
            "sha256": hashlib.sha256(bt.HTML.read_bytes()).hexdigest(),
            "viewport": "360x640",
            "pointer_lift": True,
            "pieces_after_reload": 9,
            "external_requests": net,
            "errors": errors,
        }
        print(details)
        (bt.ROOT / "qa").mkdir(exist_ok=True)
        (bt.ROOT / "qa/download.json").write_text(json.dumps(details, indent=2) + "\n")
    finally:
        c.close()
        b.close()
