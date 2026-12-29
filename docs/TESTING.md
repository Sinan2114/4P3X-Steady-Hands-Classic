# Testing Steady Hands™ Classic

Run commands from the folder containing `build.py`. Building needs Python 3.10 or later. Use Node.js 22 for the syntax and physics tests. The browser tests use Python Playwright and Chromium. Only installing the test tools needs an internet connection.

## Build and test

```sh
python build.py
python tools/check_source.py
python tests/test_build.py
python tools/audit.py
node tests/physics.cjs
node tests/grips.cjs
node tests/realplay.cjs
```

The standard physics run checks 20,000 pieces. For all five difficulties, with and without Wider grip, use `node tests/physics.cjs --all`. This checks 200,000 controlled lifts and 20,000 intended rim contacts.

## Browser tests

Install the test dependencies in a virtual environment. You can set CHROMIUM to an existing compatible executable instead of installing a browser with Playwright.

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/browser_test.py
python tests/browser_test.py --gl --output qa/gl-results.json
python tests/open_file.py
python tests/controls_test.py
python tests/challenges.py
python tests/input_release.py
python tests/resilience.py
python tests/save_release.py
python tests/migration_and_world.py
python tests/rounds.py
python tests/download.py
python tests/rendering.py
python tests/audio_failure.py
python tests/performance_sample.py
```

The tests simulate device speech availability, touch input, storage errors and graphics loss. They exercise real game state with a mix of UI interaction and isolated test probes. A software renderer cannot predict phone battery use or frame rate.

## Device checks

1. Export a backup before switching versions. Try the standalone download and the extracted player ZIP. Disable connectivity after downloading and open the HTML locally.
2. Try Worlds 1, 100 and 200. Tap adjacent pieces, change orientation and check whether the right label appears.
3. Compare direct drag and the joystick at 10%, 40% and 100%. Try Fine. Release the pad and check for unwanted movement.
4. Check speech, sound, mute, vibration and pause separately. Record unavailable features. Switch apps and verify that play remains paused on return.
5. Check solo and two-player turns, scores, board replay and the World 200 wrap. Test export and import on a spare save.
6. Report the device, browser version, orientation, world, character, settings, expected behaviour and steps to reproduce. Remove personal information.

### Keyboard-only first lift walkthrough

Use this check in a desktop browser with a fresh solo board and the default Standard difficulty to verify one full turn without a mouse:

1. From the title screen, keep **World 001** (*Games Room*) selected and press **Tab** until **Play ▶** has focus, then press **Enter** (or **Space**).
2. **Select a piece:** **Pip** opens with focus already on **Tick-tock** inside the **Play board** group, the score at `0000`, the cleared count at `0/10`, **Battery 4 of 4**, and the prompt *Choose a piece*. Use **Tab** / **Shift+Tab** if you want to inspect other pieces, then return to **Tick-tock** and press **Enter** to select it. Focus moves directly to **Play board** (`#stage`), the caption changes to `Tick-tock · 100 pts`, the status reads *Move both tips inside the rim*, and the action button shows **Lower**.
3. **Lower:** Use the **Arrow keys** to move both tweezer tips inside the rim until the status reads *Inside the rim · lower now* and **Lower** highlights green. (Toggle **Fine** if you need slower movement.) Wait until **Lower** is enabled, then press **Space** or **Enter** to lower. Pressing **Space** before steering triggers *Rim contact* (*Buzz · Score remains zero*) and drops **Battery** by one.
4. **Grip:** Use the **Arrow keys** to align the tips over the gold pin until the status reads *On the pin · grip now* (or *Tap briefly · fragile!* for a fragile piece such as Tick-tock) and **Grip** highlights green. Tap **Space** or **Enter** briefly to grip (do not hold longer than needed on fragile pieces).
5. **Lift:** Use the **Arrow keys** to bring the piece to the centre of the opening until the status reads *Clear · lift now* and **Lift** highlights green (if shutters are present, wait until they open). Press **Space** or **Enter** to lift.
6. **After a successful lift:** The result deck displays `Lifted! +100` with `Tick-tock` beneath it, the player score increases by `100`, the piece is marked as cleared (`1/10`), and the turn advances cleanly.
7. **Pause and resume:** During an unfinished lift, press **Escape**. The **Paused** dialog (*Games Room · Pip*) opens with focus on the **Close** (`×`) button. Press **Escape** again (or **Tab** to **Resume** and press **Enter**) to close the dialog; focus returns to **Play board** (`#stage`). Resuming preserves the current attempt. If you save and exit to the title screen, completed lifts and buzzes are saved, while an unfinished lift restarts when you return.

## Reproduce the release

Compare the standalone game's SHA-256 with [PLAYABLE.sha256](PLAYABLE.sha256). The optional packaging command requires the tested HTML digest to match. For development builds use `python build.py` alone.

```sh
python tools/package_release.py dist/release
```

Choose a fresh destination. The packer uses the reviewed list in `tools/release-files.txt`, reads both ZIPs back, rebuilds the game in a temporary directory and writes checksums. For a new release, review changes to that list and update the expected digest only after testing the new bytes. No publishing step runs automatically.
