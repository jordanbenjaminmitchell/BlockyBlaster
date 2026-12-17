# Blocky Blaster 6.5 checks

Run these commands from the project root on Linux with Godot 4.3. The test process writes saves. Use an isolated profile.

```sh
godot --headless --import
XDG_DATA_HOME="$(mktemp -d)" godot --headless --script tests/run_simulation.gd
XDG_DATA_HOME="$(mktemp -d)" godot --headless --script tests/landing.gd
XDG_DATA_HOME="$(mktemp -d)" godot --headless -s tests/score_history.gd
```

The 6.5 source passed 126 gameplay and effects checks, 8,476 landing checks and the score history test in headless Godot 4.8. Check touch controls, display fit and animation timing on a device.

Run the optional difficulty simulation with `godot --headless -s tests/sim_difficulty.gd`. The player models use heuristics. The simulation changes the seed on retries while the game retains the original seed. See [Balance.md](Balance.md) for the earlier 6.4 benchmarks.
