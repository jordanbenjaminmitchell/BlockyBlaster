# Blocky Blaster 2.1
 
**[Download Blocky Blaster 2.1 for Android](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/download/v2.1/BlockyBlaster-2.1.apk)** · [Release notes](https://github.com/jordanbenjaminmitchell/BlockyBlaster/releases/tag/v2.1)


## Install and play

Open BlockyBlaster-2.1.apk on Android. Allow installation from the app opening the APK if prompted. The package studio.orbit.blockyblaster can coexist with the supplied sample. It requests vibration and has no Internet permission. Use an updated Android System WebView with support for BigInt, optional chaining and modern Canvas APIs. Enable an installed US English voice for offline narration.

Choose a mode, edit the optional flight code and tap a pilot. Sunny triggers rockets when halves join. Cosmo summons a UFO on every sixth piece. Collect more pilots by reaching stages 2, 4 and 6. Pick a flight code and keep the same pilot, special rate, mode, choices and actions to reproduce a run. Time bonuses depend on elapsed gameplay time.

* Tap any tray piece for a free clockwise quarter turn. Shape Shifter adds a mirror flip once per tray. Tap or hover over any icon in the strip above the board for the description, stack count and speaker. Swipe across longer builds. The countdown pauses while the description is open.
* Drag pieces slightly above your finger. The preview lights up complete lines. Complementary triangles share one square. Both specials fire on a clear and the last half determines the color.
* One line fills the last pip of the opening charge. Tap the rocket or UFO, then drop a piece. The rocket blasts its first square's row and its vertical neighbors. The UFO targets the most occupied column and pays extra per gem. Collect three lines to recharge. Tap an armed power again to cancel.
* Ten matching colors score ten times the line base. Two pure rows of the same color multiply the move again. Specials can activate further specials. Each position enters the destruction queue at most once per move.
* Kids can ask for a hint, undo a move or restart a stage. Classic has two retries per run. Cosmic Rush replaces a stuck board and stops counting down during menus or speech. A lost timed stage can be retried.
* Pick one of three cards after a win. Tap the speaker to hear the title and description. Choose is separate. Read-all is enabled for Kids by default. Android speech uses the device's installed engine. System volume also applies.
* The star button shows the current build. The book shows block powers. The pause panel has settings, the run seed and save and exit. A new run retires the current one. There is one local save slot and up to 100 archived runs. Uninstalling removes the local save.

## Build from source

This is a Java Android Activity with a bundled Canvas/WebView game. It runs from local assets. Java provides Android TTS, haptics and lifecycle integration. There is no web server, analytics service, external font or online asset download. Android supplies system fonts and emoji glyphs. All project assets are included.

On Linux with JDK 17 or 21, Android SDK platform 35, Android Build Tools 35.0.0 and Bash:

```sh
export ANDROID_HOME="$HOME/Android/Sdk"
read -rs -p "Keystore password: " KEYPASS
export KEYPASS
bash build.sh
adb install BlockyBlaster.apk
adb shell am start -W studio.orbit.blockyblaster/.Main
```

Use an absolute SDK path. BUILD_TOOLS and ANDROID_JAR can override the defaults. Set ECJ to the absolute path of Eclipse Compiler for Java 3.38.0 to use the compiler used for this build. The default javac route requires a full JDK. The build creates orbit.p12 if missing. Keep this file and password private and reuse them to sign updates to your own builds. The supplied APK's signing key is excluded. A locally signed build requires a separate application ID or uninstalling the delivered version first. The script packages resources and assets, compiles Java, creates DEX with D8, aligns and signs the APK and verifies it.

## Project map

* Main.java and AndroidManifest.xml provide the Android shell.
* assets/core.js contains geometry, the random generator, legal moves, line analysis, scoring, clock and reaction queue.
* assets/cards.js registers the upgrade hooks. Hooks run in acquisition order. Line and scoring cards can recur up to three stacks in normal offers. Broad category interactions depend on board state and hook order.
* assets/stage.js creates and verifies the stage and generates draft options.
* assets/art.js draws the board, gems, sky, mascot, preview and effects. icon.svg is the launcher art source and res/drawable/icon.png is its packaged version.
* assets/index.html and assets/app.js provide the controls, game loop, local storage, spoken copy and Web Audio.
* Catalog.md lists the implemented cards and special blocks. test.cjs regenerates it.

## Audio

The looping instrumental uses an adaptation of measures 1–4 of J. S. Bach's Prelude in C major, BWV 846, Well-Tempered Clavier I, based on the public-domain Bach-Gesellschaft Ausgabe volume 14 (Leipzig, 1866). The ascending cue uses the opening notes. Sound is synthesized at runtime with adjustable tempo and timbre. There is no third-party recording. Action sounds use short procedural sweeps. Narration uses the exact card title followed by the displayed description. A new request stops the previous utterance.

## Run the tests

From this folder, use Node 22 or newer. Browser automation also uses Python 3 and Playwright with Chromium. CHROME may point to an installed Chromium or Chrome Headless Shell.

```sh
node test.cjs 10000
node effects.cjs
node runs.cjs
python -m pip install playwright
python -m playwright install chromium
python ui.py
```

The UI test produces temporary screenshots in the parent directory. It uses a speech bridge stub to inspect utterances and completion callbacks. See Testing.md for scope and limits.
