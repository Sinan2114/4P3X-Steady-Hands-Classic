# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Projection checks against the same camera and meshes used by the offline game."""

import json

from browser_test import ROOT, SCRIPT_BEFORE_BOOT, probe, start, sync_playwright

# Expose references only inside an isolated test copy of the game closure.
script = SCRIPT_BEFORE_BOOT
hook = "// @projection-test"
assert script.count(hook) == 1
script = script.replace(hook, hook + "\n    refs:{cursor,marker,tool,jaws},")
with sync_playwright() as p:
    b, c, g, errors, net = start(p)
    try:
        report = probe(g, "projection", script)
        assert report == dict(zoom_extremes=120, centre_alignment_pairs=30)
        assert not errors and not net, (errors, net)
        (ROOT / "qa").mkdir(exist_ok=True)
        (ROOT / "qa/rendering.json").write_text(json.dumps(report, indent=2) + "\n")
        print("PASS", report)
    finally:
        c.close()
        b.close()
