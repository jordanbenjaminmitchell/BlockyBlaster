# Blocky Blaster 6.2 checks

Run these commands from the project root on Linux with Godot 4.3. The test process writes saves. Use an isolated profile.

```sh
godot --headless --import
XDG_DATA_HOME="$(mktemp -d)" godot --headless --script tests/run_simulation.gd
```

The release run passed 68 checks, including reward and failure recovery after a JSON reload, reroll spending, returning to pause from settings, layer restoration and sticker counts. The suite also exercises stage endings, retries, selected sticker behaviors and special blocks. It does not prove every card description matches its effect.

The simulation played 201 stages and 2,244 moves. Cleared runs were 4/5 in Kids Adventure, 6/8 in Score Attack, 5/5 in Cosmic Rush and 3/8 in Boss Rush. These small automated samples do not predict human completion rates.

## Device checks still needed

Check dragging at the screen edges, pause and background transitions, audio, speech, pilot visibility and touch targets on Android. Test Windows launch, resizing and pointer input. Verify a full run and a restart at the reward screen on both platforms.
