# Steady Hands™ Classic Edition

**v2.0.0 public beta** · A browser game by **Kyzel Kreates™** and **4P3X AI™**

Guide the tweezers through the opening, grip the gold pin and lift the piece without touching the rim. Clear ten pieces to finish a board. A buzz costs up to 25 points and ends your turn.

[Download the game](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/releases/download/v2.0.0/SteadyHands-2.0.0.html) · [Player ZIP](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/releases/download/v2.0.0/SteadyHands-2.0.0.zip) · [Source ZIP](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/releases/download/v2.0.0/SteadyHands-2.0.0-Source.zip)

<p>
  <img src="docs/title.png" alt="Title screen with the world selector and solo or two-player controls" width="230">
  <img src="docs/board.png" alt="Vintage board with ten selectable pieces and a score display" width="230">
</p>

## Play offline

Save the HTML and open it in a current browser. If your phone only shows a preview, download the player ZIP, extract it in Files, then open the HTML from Downloads. No account or server is needed to play.

- Pick any of **200 worlds**. Each has ten character slots. Play solo or pass the device after a lift or buzz.
- Choose a piece. Drag on the board or use the pad. Tap **Lower**, **Grip**, then **Lift** when aligned. Release quickly on fragile grips. Wait for shutters to open.
- On a keyboard use Tab to select a piece, arrows to steer, Space or Enter to operate and Escape to pause.
- The five difficulty settings change the precision required. **Fine** slows movement by 70%. Settings includes joystick speed, a wider grip, reduced motion, vibration and a lightweight 2D board.
- 3D uses WebGL 2 when available. Slow or interrupted 3D play can switch to 2D. VexSpark™ guidance uses an available local English voice. The on-screen instructions and sound effects work without one.

**Keep a backup.** Use Settings → Export save before changing devices or opening a new version. Local file storage depends on the browser. Import a Classic JSON backup in Settings. If the game says “Session only”, export before closing.

## Build from source

Download and extract the source ZIP above, or use a checkout of this repository. With Python 3.10 or later, run this from the folder containing `build.py`.

```sh
python build.py
```

Open `dist/SteadyHands-2.0.0.html`. The build uses the Python standard library and bundled assets. No package installation or internet connection is required. The extra `dist/check.js` is for testing.

## Make a world

```sh
python tools/worlds.py template my-world.json --slot 42
python tools/worlds.py validate my-world.json
python build.py --world-pack my-world.json --output custom/index.html
```

Slot 42 replaces World 43. Slots are zero-based. Slot zero is reserved for the tutorial. Each override contains ten characters with ten part names each. Custom packs use separate saves. Export before changing a pack.

## Help test the beta

Start with the [test guide](docs/TESTING.md) or [architecture notes](docs/ARCHITECTURE.md). Reports from modest phones, tablets and keyboard-only players are especially useful. Include the browser, input method, world and steps to reproduce. Keep personal saves out of public issues.

Local testing uses simulated input and browser rendering. Physical Android and laptop performance, voice output and vibration still need device testing.

[Contribute](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Licence

The original code and game content use the [MIT licence](LICENSE). Trademarks are reserved. The renderer and fonts retain their [third-party notices](THIRD_PARTY_NOTICES.md).
