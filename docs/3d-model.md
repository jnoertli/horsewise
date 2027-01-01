# 3D-Pferd im Stall

Der Stall zeigt ein 3D-Pferd zum Antippen. Es gibt zwei Quellen:

1. **Eigenes Pferd (Standard).** Im Code gebaut (`src/components/HorseViewer.tsx`), mit Gang und Blinzeln. Immer vorhanden.
2. **Eigenes Modell.** Liegt unter `public/models/horse.glb` eine Datei, lädt die App sie und zeigt sie statt des eigenen Pferdes. Fehlt die Datei oder lädt sie nicht, bleibt das eigene Pferd. Mit `?model=0` hinter der Adresse lässt sich das Modell zum Vergleich abschalten.

## Aktuelles Modell

`public/models/horse.glb`: vom Projektinhaber bereitgestellt, Nutzung in der App von ihm bestätigt. Die genaue Quelle und der Lizenztext sind hier noch nicht festgehalten. Bitte nachtragen (Quelle, Lizenz, Datum), bevor die App öffentlich beworben wird.

## Modell einsetzen

1. **Lizenz klären, bevor die Datei ins Repo kommt.** Das Repo `jnoertli/horsewise` ist öffentlich, die Datei wäre für alle herunterladbar. Gebraucht wird: Nutzung in einer Web-App, kommerziell, Weitergabe der Datei als Teil der App. Bei KI-erzeugten Modellen (z. B. Meshy, Tripo) hängt das vom Tarif und den AGB des Dienstes ab. Quelle und Lizenz bitte hier festhalten.
2. Datei als `public/models/horse.glb` ablegen. Empfohlen: unter 50 000 Dreiecke, Texturen bis 2048 px, Meshopt oder unkomprimiert (kein Draco).
3. `public/models/horse.json` anpassen:
   - `rotationY`: Drehung in Grad, damit das Pferd nach rechts schaut (+x). Das aktuelle Modell schaut nach +z und braucht `90`.
   - `length`: Länge in Szenen-Metern (Standard 2.6).
   - `spots`: Lage der antippbaren Punkte relativ zur Modellbox: `[Länge, Höhe, Breite]`, je 0 bis 1, Kopf bei Länge 1. Optional `"bone": "Name"`, wenn die Datei ein Skelett hat und der Punkt mitwandern soll.
   - `clips`: `{ "idle": "Name", "walk": "Name" }`, falls die Animationen anders heissen (sonst wird nach «idle/stand» und «walk» gesucht).
4. **Punkte einstellen:** Seite mit `?spots=1` öffnen. Ein Tipp aufs Modell zeigt die Koordinaten, die in `spots` gehören.

## Was das Modell kann und was nicht

- **Ohne Skelett und Animation** (wie aktuell): Das Pferd steht, atmet leicht und lässt sich drehen. «Im Schritt» wird ausgeblendet.
- **Mit Skelett und Clips:** Idle und Gang werden überblendet.
- **Fell und Abzeichen:** Farbe kommt aus dem Foto. Abzeichen (Streifen schmal/mittel/breit, unterbrochen, Stern, Schnippe, Laterne; pro Bein keine/Fessel/Socke/halbhoch/Strumpf; gezackte Ränder) werden direkt im Material des Modells berechnet (`addMarks` in `HorseViewer.tsx`), brauchen also keine Texturbearbeitung. Die Lage der Zonen ist auf das aktuelle Modell abgestimmt (Kopf bei x 0.76 bis 1, Beine unter y 0.36). Bei einem anderen Modell müssen diese Werte im Shader angepasst werden. Beim einfachen Pferd werden Streifen und Beine nur angedeutet. Weisse und graue Grundfarben werden nur ungefähr getroffen.

## Foto → Aussehen

Im Stall: «So sieht <Name> aus: Foto nutzen». Das Foto wird nur im Browser gelesen und nie hochgeladen. Du tippst auf Fell und Mähne (oder wählst die Abzeichen per Auswahl), die App liest die Farbe. Gespeichert werden nur die Farben (im Browser, `localStorage`), nie das Foto. Es ist keine KI-Erkennung: Das Pferd wird nicht aus dem Foto nachgebaut.
