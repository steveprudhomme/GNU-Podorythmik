# Feuille de route

| Jalon | Résultat attendu | Vérification |
| --- | --- | --- |
| 0.1.0 · Premier son | Huit notes et deux exercices MIDI | Compiler LV2/VST3, tester le moteur et ouvrir les ensembles de greffons |
| Banque acoustique | Importer un dossier WAV avec manifeste, licences et trois à cinq prises par articulation | Comparer les attaques à l’oreille, rejeter un manifeste incomplet et conserver la banque active |
| Ardour et réglages | Régler les pieds, le bois et la résonance | Jouer les deux exercices dans Ardour sous Windows, Linux et macOS, puis rouvrir la session |
| 0.2.0 · Démo Web | Moteur partagé et interface bilingue sur GitHub Pages | Jouer par Web MIDI, clavier et toucher depuis le chemin public |
| Manuels | Publier les cartes DITA en HTML et PDF | Tester les liens et faire suivre le tutoriel par une personne débutante |

## Travail sur le son — version 0.8.0

Les trois fonctions sont livrées sur le Web et dans les greffons. Les essais d’écoute ci-dessous restent disponibles pour évaluer et affiner les réglages. Les 19 WAV ont reçu un fondu de 13 à 25 ms. Humaniser varie la vélocité de ±4 unités au maximum et le placement dans la boucle Web de ±6 ms. L’ambiance utilise quatre réflexions couplées et une décroissance nominale de 0,36 s.

### 1. Adoucir la fin de chaque prise

Écouter les 19 WAV individuellement, puis enchaîner les trois gestes. Les prises découpées comportent déjà de courts fondus. Repérer celles dont la résonance semble encore coupée. Pour chacune, chercher d’abord une fin naturelle dans l’enregistrement source, avant la parole ou la frappe suivante. Appliquer ensuite un fondu de sortie adapté à la queue du son (essayer 5 à 25 ms). Garder l’impact initial net. Si le défaut apparaît seulement en jeu polyphonique, vérifier aussi la coupure d’une voix lorsqu’elle est remplacée.

**Validation.** Comparer l’original et la prise corrigée au même niveau, au casque, puis dans le tic-et-tac à tempo lent et à 133 BPM. Vérifier les deux canaux, la netteté de l’attaque et la disparition du clic ou de la coupure audible.

### 2. Ajouter un bouton « Humaniser » (*Humanize*)

Étudier les variations de frappe par articulation de *Superior Drummer* comme référence d’usage. Le moteur de Podorythmik possède déjà trois groupes indépendants de 8, 4 et 5 prises. Proposer un bouton et une intensité pour enrichir cette rotation. [Discussion sur les variations dans Superior Drummer 3, forum Toontrack](https://www.toontrack.com/forums/topic/sd3-interface-change-colors/)

**Algorithme à essayer.** Conserver le geste MIDI demandé et tirer la prise dans son groupe sans remise. Faire varier légèrement la vélocité autour de la valeur reçue. Essayer une distribution triangulaire centrée sur zéro pour privilégier les petites différences (jusqu’à ±4 unités MIDI à l’intensité maximale du premier prototype). Garder les valeurs entre 1 et 127 et traiter une vélocité nulle comme aujourd’hui. Pour la boucle programmée, essayer séparément un léger décalage temporel (jusqu’à ±6 ms), calculé par rapport à la grille absolue. Préserver les accents, l’ordre des trois frappes, le quatrième pas silencieux et la durée du cycle. En jeu direct, conserver la réponse immédiate du clavier.

**Validation.** À intensité zéro, retrouver la dynamique et le placement actuels avec la rotation existante. À intensité élevée, comparer à l’oreille plusieurs boucles au même tempo. Avec une graine de test fixe, vérifier les bornes de vélocité et de temps ainsi que l’absence de dérive après 100 cycles.

### 3. Simuler l’ambiance d’une petite pièce

Prototyper une réverbération stéréo courte, commune aux trois gestes. Envoyer une partie du son vers des réflexions précoces, puis une décroissance légèrement amortie. Essayer des durées de 0,2 à 0,6 s. Sur la planche, proposer un réglage « Ambiance de pièce » qui dose le signal réverbéré. À zéro, restituer le signal direct. Laisser la queue s’éteindre naturellement entre les frappes et après l’arrêt de la boucle.

**Validation.** Comparer le son direct et l’ambiance au même niveau perçu, au casque et sur enceintes. À 133 BPM, distinguer chaque attaque et percevoir la pause du tic-et-tac. Vérifier la continuité lors du réglage et le coût du traitement à 44,1 et 48 kHz dans le navigateur et dans Ardour.

Les versions de ces jalons seront attribuées après validation.

## Attaque et comparaison des gestes — 0.10.0

- Prototype réalisé : aligner les 17 prises au premier franchissement de 6 % du maximum. Mesurer les 30 premières millisecondes par fenêtres de 2 ms. La médiane du centre de la fenêtre la plus forte est de 13 ms (droit avant), 7 ms (gauche) et 1 ms (droit arrière).
- Exciter la planche par une courte impulsion de pression et un contact irrégulier dont l’enveloppe suit les mesures de chaque groupe. La durée varie légèrement entre les coups. Aucun second impact explicite à ce stade.
- Écoute comparative : choisir un geste à l’arrêt pour entendre la prise puis la synthèse au niveau efficace ajusté, sans ambiance. Ensuite, lancer le tic-et-tac et alterner la source.
- Validation à l’oreille à faire : reconnaître les trois gestes au casque, vérifier la netteté du premier contact, puis comparer le mouvement de la boucle à 133 BPM.
