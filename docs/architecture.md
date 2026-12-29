# Architecture de la première version

Le moteur C++17 compile indépendamment de DPF. L’adaptateur reçoit les événements MIDI horodatés. Il rend le son jusqu’à la prochaine frappe, déclenche la voix et poursuit jusqu’à la fin du bloc. Seize voix lisent une banque immuable, préparée à la création de l’instance. La dix-septième frappe remplace la voix la plus ancienne dans l’ordre de déclenchement. La lecture interpole entre deux échantillons et respecte la fréquence de l’hôte. Le seuil de vélocité 80 sélectionne la couche forte.

| Critère | DPF | JUCE |
| --- | --- | --- |
| Greffons de bureau | Adaptateurs LV2 et VST3 utilisables depuis CMake | Autre solution pour encapsuler le moteur et développer une interface |
| Périmètre de ce jalon | Petit adaptateur MIDI, interface générique de l’hôte | Les composants d’interface ne sont pas nécessaires au premier son |
| Web | Adaptateur AudioWorklet indépendant prévu | Le même découplage du moteur reste possible |

Nous retenons DPF pour compiler les deux formats avec le même adaptateur minimal. La révision et l’empreinte de l’archive figurent dans CMakeLists.txt. Pour les banques externes, préparer et valider les prises sur un fil de travail, publier la nouvelle banque entre deux blocs et différer la libération de l’ancienne jusqu’à la fin de ses voix. Cette fonction appartient au prochain jalon.

DISTRHO. (s. d.). *DPF* [Code source]. https://github.com/DISTRHO/DPF/tree/b2db699be0a10fb06690313ac5e097bfb4fe5d66

JUCE. (s. d.). *JUCE* [Code source]. https://github.com/juce-framework/JUCE
