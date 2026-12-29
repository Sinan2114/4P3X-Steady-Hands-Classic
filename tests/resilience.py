# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Integration tests using separate tabs, real file inputs, Web Audio and simulated speech and renderer failure."""

import json

from audio_failure import simulate_speech
from browser_test import HTML, ROOT, start, sync_playwright, tap

KEY = "4p3x.steadyhands.classic.1"
FIXTURE = json.loads((ROOT / "tests/v1-fixture.json").read_text())


def read(g):
    return g.evaluate("key=>localStorage.getItem(key)", KEY)


def upload(g, item):
    g.set_input_files(
        "#restore",
        dict(name="test.json", mimeType="application/json", buffer=json.dumps(item).encode()),
    )


def saves(p, result):
    b, c, g, errors, net = start(p)
    try:
        twin = c.new_page()
        twin.on("pageerror", lambda error: errors.append(str(error)))
        twin.goto(HTML.as_uri())
        tap(g, "players")
        saved = read(g)
        assert json.loads(saved)["players"] == 2
        twin.locator("#warn").wait_for()
        tap(twin, "next")
        assert read(twin) == saved
        twin.close()
        result["two_tabs"] = "pass"
        g.evaluate("key=>localStorage.setItem(key,'{truncated')", KEY)
        g.reload()
        tap(g, "players")
        assert read(g) == "{truncated" and "protected" in g.inner_text("#warn")
        tap(g, "settings")
        for bad in [
            dict(FIXTURE, clean=1),
            dict(
                FIXTURE, boards={"0-2-1": dict(FIXTURE["boards"]["0-1-1"], owners=[1, 1] + [0] * 8)}
            ),
            dict(
                FIXTURE,
                boards={"0-2-1": dict(FIXTURE["boards"]["0-1-1"], faults=1, points=[75, 0])},
            ),
            dict(FIXTURE, pack="workshop"),
            dict(FIXTURE, junk="x" * 5000001),
        ]:
            g.eval_on_selector("#notice", "e=>e.textContent=''")
            upload(g, bad)
            g.locator("#notice").filter(has_text="Invalid Classic save").wait_for()
            assert read(g) == "{truncated"
        result["corrupt_save_protected"] = True
        result["invalid_imports_rejected"] = 5
        g.evaluate("""()=>{const orig=File.prototype.text;
        File.prototype.text=function(){
          return new Promise(resolve=>{
            window.completeRead=async()=>resolve(await orig.call(this))
          })
        }}""")
        upload(g, FIXTURE)
        assert g.evaluate("typeof completeRead==='function'")
        tap(g, "close")
        g.evaluate("completeRead()")
        assert read(g) == "{truncated"
        result["dismissed_import_aborted"] = True
        g.reload()
        g.evaluate(
            "()=>{Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}}"
        )
        messages = []

        def answer(d):
            messages.append(d.message)
            if len(messages) == 2:
                d.dismiss()
            else:
                d.accept()

        g.on("dialog", answer)
        tap(g, "settings")
        upload(g, FIXTURE)
        for _ in range(100):
            if len(messages) >= 2:
                break
            g.wait_for_timeout(20)
        assert len(messages) == 2 and "session only" in messages[1] and read(g) == "{truncated"
        assert g.locator("#modal").is_visible()
        upload(g, FIXTURE)
        g.locator("#modal").wait_for(state="hidden")
        assert len(messages) == 4 and "1/10" in g.inner_text("body") and read(g) == "{truncated"
        assert "Session only" in g.inner_text("#warn")
        result["quota_failure_cancel_retry_and_session_import"] = True
        assert not errors and not net, (errors, net)
    finally:
        c.close()
        b.close()


def failure_and_audio(p, result):
    b, c, g, errors, net = start(p, True)
    try:
        simulate_speech(g)
        g.evaluate("""()=>{
          voices.push({lang: 'en-GB', localService: true});
          window.stats={started:0,ended:0};
          const a=AudioContext.prototype,osc=a.createOscillator;
          a.createOscillator=function(){
            stats.started++;
            const o=osc.call(this);o.addEventListener('ended',()=>stats.ended++);return o
          }
        }""")
        tap(g, "play")
        assert "3D" in g.inner_text("#deck")
        tap(g, "piece0")
        assert g.evaluate("""()=>{let cv=document.querySelector('#stage canvas');
          window.originalCanvas=cv;
          const ext=cv.getContext('webgl2')?.getExtension('WEBGL_lose_context');
          if(ext)ext.loseContext();return !!ext}""")
        for _ in range(100):
            if g.evaluate("document.querySelector('#stage canvas')!==originalCanvas"):
                break
            g.wait_for_timeout(35)
        assert g.evaluate("!!document.querySelector('#stage canvas').getContext('2d')")
        assert g.inner_text("#operate").lower() == "lower" and "0/10" in g.inner_text("#scores")
        assert g.evaluate("cues.length === 1 && cues[0].voice.localService === true")
        tap(g, "sound")
        assert g.evaluate("cancellations === 1")
        g.mouse.move(225, 300)
        g.mouse.down()
        g.mouse.move(130, 342, steps=6)
        g.mouse.up()
        g.locator("#operate.green").wait_for()
        g.tap("#operate")
        g.locator("#operate").filter(has_text="Grip").wait_for()
        assert g.evaluate("cues.length === 1 && stats.started === 0")
        tap(g, "sound")
        tap(g, "pause")
        g.wait_for_timeout(300)
        audio = g.evaluate("stats")
        assert audio["started"] > 0 and audio["started"] == audio["ended"], audio
        assert "Paused".lower() in g.inner_text("#modal").lower()
        assert not errors and not net, (errors, net)
        result.update(
            webgl_loss_mid_turn="2D retained turn and reached Grip",
            oscillator_events=audio,
            simulated_speech_muted=True,
            mute_and_pause=True,
            browser=b.version,
        )
    finally:
        c.close()
        b.close()


if __name__ == "__main__":
    result = {}
    with sync_playwright() as p:
        saves(p, result)
        print("Save cases passed", flush=True)
        failure_and_audio(p, result)
    result.update(external_requests=[], browser_errors=[])
    (ROOT / "qa").mkdir(exist_ok=True)
    (ROOT / "qa/resilience.json").write_text(json.dumps(result, indent=2) + "\n")
    print("PASS", result)
