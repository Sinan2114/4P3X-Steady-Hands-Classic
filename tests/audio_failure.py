# 4P3X AI™ · © 2026 Kyzel Kreates™
"""Exercise interruption and unavailable sound hardware without changing the game."""

import json

from browser_test import ROOT, drag, start, sync_playwright, tap


def simulate_speech(page):
    """Use test doubles for device voices. No platform speech is needed."""
    page.evaluate("""() => {
      window.voices = [
        {lang: 'en-GB', localService: false, default: true},
        {lang: 'en-GB'},
        {lang: 'en-GB', localService: 'true'},
        {lang: 'fr-FR', localService: true}
      ];
      window.cues = [];
      window.cancellations = 0;
      window.SpeechSynthesisUtterance = class {
        constructor(text) { this.text = text; }
      };
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        getVoices: () => voices,
        speak: prompt => cues.push({text: prompt.text, voice: prompt.voice, lang: prompt.lang}),
        cancel: () => cancellations++
      }});
    }""")


def run(p):
    b, c, g, errors, net = start(p)
    try:
        tap(g, "settings")
        g.check("[data-pref=motion]")
        tap(g, "close")
        g.evaluate("""()=>{
          window.attempts=0;
          const audio=AudioContext.prototype,create=audio.createOscillator;
          audio.createOscillator=function(...args){
            attempts++;
            if(attempts===1)throw new DOMException('Audio device interrupted','InvalidStateError');
            return create.apply(this,args)
          }
        }""")
        simulate_speech(g)
        tap(g, "play")
        tap(g, "piece0")
        assert g.evaluate("cues.length === 0")
        assert g.locator("#hint").inner_text()
        g.evaluate("voices.push({lang: 'en-US', localService: true})")
        drag(g, -95, 42)
        g.locator("#operate.green").wait_for()
        g.tap("#operate")
        g.locator("#operate").filter(has_text="Grip").wait_for()
        assert g.evaluate("cues.length === 1 && cues[0].lang === 'en-US'")
        g.evaluate("voices.push({lang: 'en-GB', localService: true})")
        drag(g, -20, 9)
        g.locator("#operate.green").wait_for()
        g.tap("#operate")
        g.locator("#operate").filter(has_text="Lift").wait_for()
        assert g.evaluate("cues.length === 2 && cues[1].lang === 'en-GB'")
        g.evaluate("voices.length = 0")
        drag(g, 20, -9)
        g.locator("#operate.green").wait_for()
        g.tap("#operate")
        g.locator("[data-a=piece1]").wait_for()
        assert "1/10" in g.inner_text("#scores")
        assert not errors and not net, (errors, net)
        assert g.evaluate("window.attempts") > 1
        assert g.evaluate("cues.length === 2 && cues.every(c => c.voice?.localService === true)")
        g.evaluate("voices.push({lang: 'en-GB', localService: true})")
        tap(g, "piece1")
        assert g.evaluate("cues.length === 3")
        cancellations = g.evaluate("cancellations")
        tap(g, "pause")
        assert g.evaluate("cancellations") == cancellations + 1
        tap(g, "home")
        g.evaluate("Object.defineProperty(window, 'speechSynthesis', {value: undefined})")
        tap(g, "play")
        tap(g, "piece1")
        assert g.locator("#hint").inner_text()
        assert g.evaluate("cues.length === 3")
        assert not errors and not net, (errors, net)
        result = dict(
            oscillator_interruption_recovered=True,
            lift_preserved=True,
            simulated_local_voice_selection=True,
            no_voice_fallback=True,
            pause_cancelled_speech=True,
            browser=b.version,
            external_requests=net,
            browser_errors=errors,
        )
        print(result)
        (ROOT / "qa").mkdir(exist_ok=True)
        (ROOT / "qa/audio-failure.json").write_text(
            json.dumps(result, indent=2) + "\n", encoding="utf-8"
        )
    finally:
        c.close()
        b.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        run(p)
