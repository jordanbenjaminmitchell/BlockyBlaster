# Blocky Blaster 2.1 • QA report

## Automated results

| Check | Result |
| --- | --- |
| 10,000 mixed seeded stages plus 275 solo builds | Passed. Includes all three modes and all ten bosses. Witness lengths were 9 to 27 placements. |
| 45 run simulations, 40 stages each | 1,800 stages passed with pilot perks, successive draft selections and 0%, 9% or 40% natural special rates. The largest stage score was 367,535,132,672. |
| Upgrade effects | Each of 275 individual card hooks or clock rules changed at least one constructed input compared with omitting the effect. Random state and activation markers are excluded from this comparison. |
| Geometry | 81 square-cell configurations, four single triangle orientations and 16 mixed shapes. Complement checks and four-turn mixed-shape rotation tests passed. |
| Special effects | All 33 triggered in individual fixtures. A fully occupied Supernova chain collected 100 cells once each. Both armed powers triggered. |
| Clock | Two Ice gems with Ice Age, Frost Giant, Blizzard and Absolute Zero produced 26 seconds of freeze. Frozen Fortune applied. Clock resumed on expiry. |
| Large scores | BigInt score accumulation tested beyond 80 digits. Individual move multipliers use floating point, round to whole points and cap the unscaled payout at 10^280. |
| Browser input | Chromium simulated pointer drags reached rewards in all modes. Checks covered four successive 90-degree tap rotations in each mode, hover and touch inspection, the paused clock during inspection, draft additions in the upgrade strip, placement previews, stage 2 reload, Kids retry, Classic exhaustion, timed failure, pause during rewards and speech, and board layout at 320×568, 412×915 and 800×1100. |
| Narration | Browser test bridge captured all 275 utterances. Each exactly matched the displayed name followed by its description, with the card name occurring once. Speaker clicks left the reward screen active. |
| Build | Android platform 35, Build Tools 35.0.0, Eclipse compiler 3.38.0, D8, zipalign and apksigner. V2 and V3 signatures verified. |

## What the solver proves

The generator initializes the actual board and deterministic piece stream. A greedy planner constructs a legal witness by evaluating fits, line occupancy, matched edges and half joins. Each move executes the gameplay scoring, hooks, boss behavior and chain queue. A fraction of the resulting score, constrained by a stage floor and witness ceiling, sets the target. A fresh copy replays the witness and must reach that target before the level can be used. Time trials use three active seconds per placement and a maximum of 13 planned moves. The planner does not require a manual power or undo.

This establishes an attainable route under the modeled timing. It does not promise that every partial board is recoverable, that every player will make moves at this pace or that the target is optimally balanced. Replay and play share a rules implementation. The replay check is not an independent mathematical proof of every scoring rule.

## Limits

The automated card comparison observes a state change in constructed fixtures. It does not establish balance, reachability in every build or the intended outcome of all possible combinations. Special art uses layered symbols, animated procedural gems and emoji. Many reactions share particles and sound families. The music loops a four-measure adaptation. The special-rate setting affects natural generation. Forced starting pieces and upgrade conversions can still introduce specials at zero.

Android speech needs a compatible installed voice. The emulator does not have a configured English synthesizer. No physical Pixel, sustained 60 FPS, audible voice quality, vibration strength or long-term playtesting with children was verified. No claim of zero bugs is made.

## Device checks

The signed version 2.1 APK installed on an Android 11 x86_64 emulator. The home screen rendered in the emulator's stock WebView. The software-only emulator ran slowly enough for Android System UI to show a nonresponse dialog and an activity launch wait to time out. Android activity logs subsequently recorded creation, resume and a launch time of 18.664 seconds under software emulation. These checks confirm packaging, installation and rendering. They do not establish physical-device latency or frame rate. The game interactions in the table above ran in Chromium with the packaged game code.

APK SHA-256
```
e08111013a4e166eaa1dcbd7e2b4c86f8ffaa773851c98ed86bfdca26535f7f2
```
