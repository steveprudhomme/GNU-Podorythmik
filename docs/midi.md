# Jouer les huit gestes / Play the eight strokes

Le numéro MIDI fait foi. Ici, 60 = do central (C4). Chaque frappe joue jusqu’à la fin. Tous les canaux sont acceptés. Une vélocité nulle reste silencieuse. / Middle C is 60 (C4). All channels trigger one-shot strokes. Zero velocity is silent.

| MIDI | Note | Pied / Foot | Geste / Stroke |
| --- | --- | --- | --- |
| 36 | C2 | Gauche / Left | Talon / Heel |
| 37 | C♯2 | Droit / Right | Talon / Heel |
| 38 | D2 | Gauche / Left | Pointe / Toe |
| 39 | D♯2 | Droit / Right | Pointe / Toe |
| 40 | E2 | Gauche / Left | À plat / Flat |
| 41 | F2 | Droit / Right | À plat / Flat |
| 42 | F♯2 | Gauche / Left | Frotté / Brush |
| 43 | G2 | Droit / Right | Frotté / Brush |

## Banque Philippe Jetté / Recorded bank

| Touche / Key | MIDI | Geste / Stroke | Prises / Takes |
| --- | --- | --- | --- |
| 1 | 60 | Pied droit avant / Right front | 8 |
| 2 | 61 | Pied gauche / Left | 4 |
| 3 | 62 | Pied droit arrière / Right back | 5 |

Chaque note mélange sa propre série. Chaque prise passe une fois avant le prochain mélange. Les notes 48 à 56 déclenchent toujours les neuf prises individuelles A1 à D3. / Each note shuffles its own takes. MIDI 48–56 still triggers the original nine recordings individually. [Banque / Sample bank](../samples/jette/README.md)

## Informations supplémentaires

Les sons témoins servent à vérifier les notes, les accents et le placement stéréo. Les noms indiquent les gestes que la future banque acoustique devra représenter.

Chaque fichier contient une mesure sur le canal 10. Compte une mesure avant de lancer la boucle. Le reel avance à 96 noires par minute. Compte « 1 et 2 et 3 et 4 et ». La gigue avance à 72 noires pointées par minute. Compte « 1 deux trois, 2 deux trois ». Les deux exercices sont des compositions pédagogiques originales.

| Exercice | Notes par croche | Vélocités |
| --- | --- | --- |
| [Reel](../examples/midi/reel.mid) | 36 39 37 38 40 39 37 38 | 108 62 87 58 100 62 87 58 |
| [Gigue](../examples/midi/gigue.mid) | 36 39 38 41 38 39 | 108 60 67 101 60 67 |
