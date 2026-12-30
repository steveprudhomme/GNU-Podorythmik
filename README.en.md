# GNU Podorythmik

Start the tic-et-tac in the Web demo and change **Sound source** during playback. Philippe Jetté’s recordings are selected initially. The physical model combines damped resonances and contact noise with weights fitted separately to the recordings for each stroke. Switching affects the next strike and lets the previous one ring out.

Play three gestures with 17 shuffled recordings by Philippe Jetté. Use keys **1–3** or MIDI notes **60–62** for right front, left and right back. [MIDI reference](docs/midi.md)

[Play in your browser](https://steveprudhomme.github.io/GNU-Podorythmik/jouer/?lang=en) · [Windows 0.8.0](https://github.com/steveprudhomme/GNU-Podorythmik/releases/tag/v0.8.0) · [Français](README.md) · [GPL-3.0-only licence](LICENSE)

Click **Play tic-et-tac** below the three pads to loop right front, left, right back and a rest. Type a tempo or move the slider from 40 to 180 BPM during practice. Select **Reset to 133 BPM** to restore the default. Use **Download MIDI** to save the exercise.

## Compare two sounds

Start the loop. Select **Humanize** and move **Intensity** to vary stroke dynamics and loop timing. Raise **Room ambience** to hear short stereo reflections. Set it to 0% to compare with the dry sound. Live notes respond immediately. In Ardour, use the three plug-in parameters.

## Play a heel stroke in Ardour

1. On Windows 11 x64, extract the release archive.
2. Copy the complete `Podorythmik.vst3` directory to a VST3 search path. Add a personal path in Ardour preferences if needed.
3. Scan for plug-ins. Create a MIDI track and select **GNU Podorythmik** as its instrument.
4. Insert MIDI note **36** at velocity **100**. Start playback. Listen for a short sound to the left. Note **37** plays to the right.

Import the [reel](examples/midi/reel.mid) or [jig](examples/midi/gigue.mid) on the same track. [MIDI reference](docs/midi.md)

## Build from the project root

Install CMake 3.24 or later and a C++17 compiler. On Windows, use the Visual Studio 2022 developer terminal. The first configuration downloads the pinned DPF source.

```sh
cmake -S . -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native --config Release
ctest --test-dir build/native -C Release --output-on-failure
```

Find both bundles in `build/native/bin/`. For an offline engine build, configure with `-DPODO_PLUGINS=OFF`. Run `python tools/python/exercises.py` to regenerate the two exercises.

[Manual source](docs/dita/en/manual.ditamap) · [Architecture](docs/architecture.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)
