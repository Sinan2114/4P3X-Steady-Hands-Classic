# Architecture and controls

The game uses a single private closure assembled by the standard-library packer. The numbered source files are ordered integration modules. Runtime assets are embedded and no package manager or server runs in the browser.

| Source | Responsibility |
|---|---|
| engine/00–02 | Shared helpers and geometry primitives |
| engine/03 | Polygon inclusion, circular tip clearance, piece fit and extraction state machine |
| engine/04–09 | Printed art, cast, shapes, worlds, wardrobe and character models |
| engine/10, 12 and 13 | Materials, mechanical tool and board rendering |
| engine/14 | Difficulty, joystick response, load, fatigue and gates |
| engine/15 | Classic wordmark |
| game/01–04 | Save schema, session variables, audio and board data |
| game/05–07 | Menu, stage lifecycle, input handlers |
| game/08–10 | Outcomes, game loop, paint and events |
| game/11 | Daily selection, validated invitations and personal records |
| game/12 | Local QR encoding and branded score card renderer |
| game/13 | Community world validation, selection and separate storage |
| game/14 | Optional native sharing, direct PNG and clipboard fallbacks |

## First open and recovery

The short `src/start.html` panel is visible before startup. Preview-only viewers and browsers without the required canvas or dialog support retain the instructions. A successful startup replaces the panel. The code under game/05 restores menu focus and displays the offline licence texts from the inert credits block. On compact boards, pointer selection uses the nearest centre among overlapping targets. Keyboard events still activate the focused piece.

## Data and source boundaries

The lists in build.py define the load order. The events module runs last, after all state is initialised. A single closure keeps browser globals private. The build script checks the complete list of expected files, writes a short filename comment before each section, and packs an inert JSON block separately from the two executable scripts. The game reads that block on startup. World records and numeric profiles do not clutter the script.

The base roster keeps a compact row per character, with three fields separated by a vertical bar. Each row holds a name, a theme and a comma-separated list of ten labels. The original first ten characters are defined in 05-characters.js. The 200 world records use named fields for name, light and motif. Samples in piece-shapes.json are thousandths of a board unit.

Browser test probes live in tests/browser/. They execute against an isolated copy of the same compiled script. The shipped game includes no test controls. Tests that depend on renderer internals use the projection marker in 13-board-renderer.js.

## Extraction

Aim → Lower → Ready → Grip → Held → Lift → Win or buzz. Each transition is gated by state, wait and collision logic. The attempt function owns position and travel. masterRound adds difficulty constraints (including fatigue and shutters when motion is enabled). The visual board reads this state. Scripted regression pilots position the tool at known clear or unsafe points, validating engine results without measuring human skill.

The rim uses continuous tip checks and a padded outline test for the piece. A green grip checks the path to the pin, including inward corners. Once lifting starts, fatigue stops tightening clearance. A held piece must fit inside the opening and pass centring/gate checks before lifting. A buzz deducts up to 25 points without negative scores. Completed lifts are committed by player and board. Two-player scores and turns share the same board, and solo adaptive streak does not affect two-player tolerance.

## Input and lifecycle

The stick has a radial deadzone, curved response, smoothed acceleration and immediate braking/reversal. Fine scales speed to 30%. An exponential response is integrated over time. A frame gap over 200 ms skips accumulated stick and key movement without losing a live drag. The focused board accepts arrows, Space and Enter. Pointer capture clears on release, cancel, blur, resize or pause. Direct board drag and keyboard arrows offer alternatives.

WebGL is attempted when supported. Context loss switches to canvas fallback. If eight or more consecutive slow 3D frames above 75 ms span at least one second, the game can switch to lightweight rendering during a turn. Auto 2D lasts only for the session. A stage observer resizes the canvas as controls or font metrics change. Sound effects use Web Audio. The optional seven English prompts use only voices reported as local by the browser. The game prefers British English, skips unavailable voices and retains the visual prompts. Pause and mute stop active feedback.

## Save and security

The original local-storage key and v1 schema are retained for the standard roster. JSON import validates bounded values, board identifiers, owner arrays, scores and preferences, copies only recognised keys, and requests confirmation. Browser file origins vary, so export/import for migration. Custom world JSON gets a separate hashed key. Tagged backups must match the pack. Legacy backups ask for confirmation because their pack is unknown. Score bounds include the turns, lifts and penalties available to each player. An unreadable save or a detected change from another tab disables automatic writes. Export the current session before closing. An explicit confirmed import can replace the stored copy. This is a best-effort stale-write check and cannot serialise simultaneous writes across browser processes.

The packer includes inline script hashes and connect-src 'none'. The game has no anti-cheat or authentication promise.

## Short taps, feedback and interruptions

The initial close-up delay protects Lower while immediately accepting steering. A valid green Grip or Lift temporarily holds the position and shutter phase for up to 150 ms. Further steering, cancellation, loss of capture, pause and a completed action clear the hold. A long press still risks breaking a fragile piece.

The projection follows the tool at high magnification so both tips stay in view. The 2D and 3D cues use the same pin and shutter state. Controls retain their roles across the transition to lightweight rendering.

A completed tenth lift is committed before the celebration. Pausing or hiding the app in that interval opens the results directly. When persistence is unavailable, Pause and Results offer an export. Import checks for an intervening change again after reading the file and confirming replacement. A failed sound device cannot block the score update.
