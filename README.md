# Blocky Blaster 6.2

[Android APK](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/download/v6.2/BlockyBlaster-6.2.apk) · [Windows x64 ZIP](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/download/v6.2/BlockyBlaster-6.2-Windows.zip) · [Release notes and checksums](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/tag/v6.2)

Drag a piece from the tray to the board. Tap a piece to rotate it. Complete a row or column to clear it, and fit two matching triangle halves together to fill a square. Reach the goal and pick a sticker for the next board.

| Mode | Goal |
| --- | --- |
| Kids Adventure | Explore ten boards with unlimited retries. |
| Score Attack | Make the target before running out of moves. |
| Cosmic Rush | Beat the clock across ten stages. |
| Boss Rush | Clear five boss stages in a row. |

Choose Liam, Ezra, Mako, Omi, Opi or Lizzy. Nova is an alternate appearance for Lizzy. Browse the [96 active stickers](Catalog.md).

## Install

Android supports ARM64 and ARMv7. The 6.2 APK uses the same application ID and signing certificate as 4.1. The new Godot game uses a different save format. Progress from the older Java version does not migrate. On Windows, extract the ZIP and launch BlockyBlaster.exe.

## Develop

Import project.godot in Godot 4.3 and press F5. Main.tscn opens the game. The rules are in scripts/core and the animated pilots are in crew. See [Testing.md](Testing.md) for the automated checks.

For Android, configure the SDK and JDK in Godot and supply your own signing key via the Android export preset or the Godot Android release environment variables. Keep keys outside the project. Install the matching export templates before running these commands.

```sh
mkdir -p build
godot --headless --import
godot --headless --export-release Android build/BlockyBlaster-6.2.apk
godot --headless --export-release "Windows Desktop" build/BlockyBlaster.exe
```

Bundled font licenses are in [licenses](licenses). The previous [4.1 release](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/tag/v4.1) remains available.
