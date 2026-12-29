# GNU Podorythmik

Jouez les neuf frappes acoustiques de Philippe Jetté dans votre navigateur ou dans Ardour. Utilisez les touches **1 à 9** sur le Web ou les notes MIDI **48 à 56**. [Consulter les prises](samples/jette/README.md)

[Jouer dans le navigateur](https://steveprudhomme.github.io/GNU-Podorythmik/) · [Windows 0.3.0](https://github.com/steveprudhomme/GNU-Podorythmik/releases/tag/v0.3.0) · [English](README.en.md) · [Licence libre GPL-3.0-only](LICENSE)

## Jouer un premier coup dans Ardour

1. Sous Windows 11 x64, extrayez l’archive de la publication.
2. Copiez le dossier complet `Podorythmik.vst3` dans un dossier VST3 analysé par Ardour. Vous pouvez ajouter un dossier personnel aux chemins VST3 dans les préférences.
3. Relancez l’analyse des greffons. Ajoutez une piste MIDI et choisissez **GNU Podorythmik** comme instrument.
4. Insérez la note MIDI **36** avec une vélocité de **100** et lancez la lecture. Un coup bref doit s’entendre légèrement à gauche. La note **37** répond légèrement à droite.

Importez le [reel](examples/midi/reel.mid) ou la [gigue](examples/midi/gigue.mid) sur cette piste. [Consulter les gestes et les accents](docs/midi.md)

## Compiler depuis la racine du dépôt

Installez CMake 3.24 ou plus récent, un compilateur C++17 et les outils de développement de votre système. Sous Windows, utilisez le terminal développeur de Visual Studio 2022 avec les outils C++. La première configuration récupère la révision verrouillée de DPF.

```sh
cmake -S . -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native --config Release
ctest --test-dir build/native -C Release --output-on-failure
```

Les ensembles LV2 et VST3 se trouvent dans `build/native/bin/`. Pour compiler le moteur hors ligne, ajoutez `-DPODO_PLUGINS=OFF` à la configuration. Pour recréer les exercices, exécutez `python tools/python/exercises.py`.

## Suivre le projet

[Version](VERSION) · [Modifications](CHANGELOG.md) · [Jalons, dont la démo Web](ROADMAP.md) · [Architecture](docs/architecture.md) · [Manuel source](docs/dita/fr/manuel.ditamap) · [Contribution](CONTRIBUTING.md) · [Conduite](CODE_OF_CONDUCT.md) · [Sécurité](SECURITY.md)
