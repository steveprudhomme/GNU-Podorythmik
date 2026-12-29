# GNU Podorythmik

Play nine acoustic foot strikes by Philippe Jetté in your browser or DAW. Use keys **1–9** on the web or MIDI notes **48–56**. [Take reference](samples/jette/README.md)

[Play in your browser](https://steveprudhomme.github.io/GNU-Podorythmik/?lang=en) · [Windows 0.3.0](https://github.com/steveprudhomme/GNU-Podorythmik/releases/tag/v0.3.0) · [Français](README.md) · [GPL-3.0-only licence](LICENSE)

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
