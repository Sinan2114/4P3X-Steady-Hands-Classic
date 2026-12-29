# Community roadmap

[Play the beta](https://kyzelkreates.github.io/4P3X-Steady-Hands-Classic/) · [Report a problem](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/issues/new/choose) · [World showcase](SHOWCASE.md)

Steady Hands™ Classic Edition is a free game by Kyzel Kreates™ and 4P3X AI™. This is a working plan. Features below are proposals until they appear in a release.

## Available in v2.1.1 beta

- Score cards use local PNG files for both downloads and native sharing.
- A UTC daily board, solo invitations, local QR codes and optional score cards.
- A personal Hall of Fame, three starter worlds and local import of community packs.

- 200 worlds, five difficulty settings and solo or local two-player turns.
- A downloadable, offline HTML file with keyboard, touch, drag and pad controls.
- Lightweight 2D and WebGL 2 boards, local saves, JSON backups and custom world tools.

## Before a stable release

| Test | What a useful report tells us |
| --- | --- |
| Touch on small screens | Which piece you tapped, which opened, screen orientation and whether steering stopped when you let go |
| Keyboard and trackpad | Whether Tab, arrows, Space and Escape work through a turn, pause and resume |
| Low-power devices | How the normal board and lightweight 2D compare after several turns |
| Sound, speech and contact | Which cues you heard offline, what happened on mute and whether vibration was available |
| Saves | Whether reloading retained the board and a test export imported into a separate profile |

Run the [device checks](TESTING.md#device-checks) on hardware you have. Include the world, character, browser and game version. Leave out private saves and personal details. Mark unavailable features as such. Automated checks cannot measure actual speaker output, grip comfort or battery use on your device.

## Proposed next

1. Improve the most frequently reported control or accessibility issue. A change needs a reproducible example and a regression test.
2. Add reviewed community worlds to the [showcase](SHOWCASE.md) as optional packs with separate saves.
3. Explore a keyboard-accessible pack editor that validates locally and exports a JSON file. Keep the game playable without the editor.

## Join in

Pick a [first contribution](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/contribute) or propose a change in [Issues](https://github.com/kyzelkreates/4P3X-Steady-Hands-Classic/issues). Explain the player problem, the smallest change that would help and a way to test it. Keep offline play, save compatibility and accessible controls intact. No accounts, advertising or tracking in the game.
