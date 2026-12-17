# Blocky Blaster 6.5

**[Download Blocky Blaster 6.5 for Android (APK)](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/download/v6.5/BlockyBlaster-6.5.apk)** · [Release notes and checksum](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/tag/v6.5)

[Download 6.5 source](https://github.com/jordanbenjaminmitchell/BlockyBlaster/archive/refs/heads/main.zip) · [Block effects](BlockEffects.md) · [Test instructions](Testing.md)

Version 6.5 adds visible fire, ice armor, wood fragments and staggered chain reactions. Pick up another piece to speed up the remaining effects.

## How to play

Drag a piece to the board. Mint outlines mark a valid landing and red outlines show an invalid one. Check marks identify landing cells and crosses identify obstructions. Gold highlights show completed lines. On a touchscreen the bottom of the piece stays above your finger. With a mouse, aim at the center of the piece.

Tap a piece to rotate it. Complete a row or column to clear it, and fit two matching triangle halves together to fill a square. Meet both the score and line goals to pick a sticker. Tap the score to review your last 40 moves. See the [scoring guide and balance tests](Balance.md).

| Mode | Goal |
| --- | --- |
| Kids Adventure | Explore ten boards with unlimited retries. |
| Score Attack | Make the target before running out of moves. |
| Cosmic Rush | Beat the clock across ten stages. |
| Boss Rush | Clear five boss stages in a row. |

Choose Liam, Ezra, Mako, Omi, Opi or Lizzy. Nova is an alternate appearance for Lizzy. Browse the [96 active stickers](Catalog.md).

## Windows

[Windows x64 ZIP for 6.2](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/download/v6.2/BlockyBlaster-6.2-Windows.zip) · [6.2 release notes](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/tag/v6.2)

For Windows 6.5, run the source project in Godot.

## Develop

Import project.godot in Godot 4.3 and press F5. Main.tscn opens the game. The rules are in scripts/core and the animated pilots are in crew. See [Testing.md](Testing.md) for the automated checks.

For Android, configure the SDK and JDK in Godot and supply your own signing key via the Android export preset or the Godot Android release environment variables. Keep keys outside the project. Install the matching export templates before running these commands.

```sh
mkdir -p build
godot --headless --import
godot --headless --export-release Android build/BlockyBlaster-6.5.apk
godot --headless --export-release "Windows Desktop" build/BlockyBlaster.exe
```

Bundled font licenses are in [licenses](licenses). The previous [4.1 release](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/tag/v4.1) remains available.

The Windows preset uses icon.ico. Configure rcedit in the Godot editor for Windows resource updates.
