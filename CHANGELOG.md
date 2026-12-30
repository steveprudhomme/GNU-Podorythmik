# Journal des modifications

## 0.10.0 - 2026-12-30

- Faire agir le contact sur les résonances et comparer chaque geste en écoute sèche, prise puis synthèse, avant le tic-et-tac.

## 0.9.1 - 2026-12-30

- Ajuster le timbre de chaque geste et la décroissance de la planche à partir de 14 prises. Comparer séparément D12, D11 et D10, réservées à la vérification. Sur les 200 premières millisecondes à pleine vélocité, l’écart quadratique moyen des niveaux par bande et par fenêtre passe respectivement de 16,4 à 5,6 dB, de 12,6 à 4,4 dB et de 11,8 à 4,8 dB dans la simulation hors ligne. La validation perceptive reste à faire.

## 0.9.0 - 2026-12-29

- Comparer en direct les prises et le modèle physique des trois gestes sur la planche Web.

## 0.8.0 — 2026-12-29

- Adoucir les fins des 19 prises, humaniser la dynamique et doser une ambiance stéréo. La boucle Web offre aussi une variation de placement sans dérive du tempo.

## 0.7.0 — 2026-12-29

- Saisir directement le tempo en BPM avant ou pendant la lecture.

## 0.6.0 — 2026-12-29

- Régler le tempo sur la planche Web de 40 à 180 BPM avant ou pendant la lecture. Le tempo initial est de 133 BPM.

## 0.5.1 — 2026-12-29

- Régler le tic-et-tac à 133 BPM à la noire dans la démo Web et le fichier MIDI.

## 0.5.0 — 2026-12-29

- Jouer et arrêter le tic-et-tac sur la planche Web, ou télécharger le même motif MIDI.

## 0.4.0 — 2026-12-29

- Jouer trois gestes avec 17 prises acoustiques en tirage aléatoire sans remise. Le moteur évite aussi les répétitions entre deux tirages complets.

## 0.3.1 — 2026-12-29

- Identifier les gestes individuels des prises B, C et D sur la planche Web et dans la référence MIDI.

## 0.3.0 — 2026-12-29

- Neuf prises acoustiques de Philippe Jetté jouables sur les notes MIDI 48 à 56 en LV2, VST3 et sur GitHub Pages. Les sons témoins restent accessibles aux notes 36 à 43.

## 0.2.0 — 2026-12-29

- Démo Web bilingue sur GitHub Pages avec moteur C++ en WebAssembly, AudioWorklet, commandes tactiles, clavier et entrée MIDI.

## 0.1.0 — 2026-12-29

- Premier instrument MIDI LV2 et VST3 avec sortie stéréo, huit notes, seize voix, deux couches de vélocité et trois variantes par couche.
- Sons témoins synthétiques, exercices MIDI de reel et de gigue, tutoriel bilingue et compilation CMake.
