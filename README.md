# GNU Podorythmik

Dans la démo Web, lancez le tic-et-tac et changez la **Source sonore** pendant la lecture. Les prises de Philippe Jetté sont sélectionnées au départ. Le modèle physique combine des résonances amorties et un bruit de contact dosés séparément pour chaque geste à partir des prises. Le changement prend effet à la prochaine frappe et laisse résonner la précédente.

Jouez trois gestes avec 17 frappes de Philippe Jetté. Les touches **1, 2 et 3** ou les notes MIDI **60, 61 et 62** jouent le pied droit avant, le pied gauche et le pied droit arrière. [Cartographie MIDI](docs/midi.md)

[Jouer dans le navigateur](https://steveprudhomme.github.io/GNU-Podorythmik/jouer/) · [Windows 0.8.0](https://github.com/steveprudhomme/GNU-Podorythmik/releases/tag/v0.8.0) · [English](README.en.md) · [Licence libre GPL-3.0-only](LICENSE)

Sous les trois touches, cliquez sur **Jouer le tic-et-tac** pour entendre la boucle avant droit, gauche, arrière droit, silence. Saisissez un tempo ou déplacez le curseur de 40 à 180 BPM, même pendant la lecture. Le bouton **Revenir à 133 BPM** rétablit le tempo initial. Le fichier MIDI à 133 BPM est téléchargeable au même endroit.

## Comparer les sons

Lancez le tic-et-tac. Activez **Humaniser**, puis déplacez **Intensité** pour varier la force des frappes et leur placement dans la boucle. Montez **Ambiance de pièce** pour entendre les réflexions stéréo. Revenez à 0 % pour comparer avec le son direct. Au clavier, les frappes répondent immédiatement. Dans Ardour, ouvrez les paramètres du greffon pour retrouver les trois réglages.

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
