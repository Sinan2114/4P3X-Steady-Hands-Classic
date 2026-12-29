# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Offline headless frame intervals, separated by actual renderer."""

import json
import math
import statistics

from browser_test import ROOT, start, sync_playwright, tap

results = []
with sync_playwright() as p:
    for gl in (False, True):
        b, c, g, errors, net = start(p, gl, viewport=(360, 640))
        try:
            tap(g, "play")
            assert ("3D" if gl else "2D") in g.inner_text("#deck")
            tap(g, "piece0")
            frames = g.evaluate("""()=>new Promise(resolve=>{
              let cv=document.querySelector('#stage canvas'), last=0, begin=performance.now(), intervals=[];
              function go(now){
                const next=document.querySelector('#stage canvas');
                if(next===cv&&last&&now>last)intervals.push([cv.getContext('2d')?'canvas':'webgl',now-last]);
                last=now;cv=next;
                if(now-begin>=5500)resolve(intervals);else requestAnimationFrame(go)
              }
              requestAnimationFrame(go)
            })""")
            series = {}
            for renderer in ("webgl", "canvas"):
                times = sorted(t for r, t in frames if r == renderer)
                if times:
                    series[renderer] = dict(
                        samples=len(times),
                        median_ms=round(statistics.median(times), 2),
                        p95_ms=round(times[math.ceil(len(times) * 0.95) - 1], 2),
                    )
            assert series and not errors and not net, (series, errors, net)
            results.append(
                dict(
                    initial="software WebGL" if gl else "Canvas",
                    observed=series,
                    switched_to_2D=gl and "canvas" in series,
                    browser=b.version,
                )
            )
        finally:
            c.close()
            b.close()
report = dict(
    environment=(
        "Headless Chromium on execution host, 360x640. Short animation-frame "
        "samples during aim. CPU contention varies. Software WebGL, no handset evidence."
    ),
    results=results,
)
(ROOT / "qa").mkdir(exist_ok=True)
(ROOT / "qa/performance-sample.json").write_text(
    json.dumps(report, indent=2) + "\n", encoding="utf-8"
)
print(results)
