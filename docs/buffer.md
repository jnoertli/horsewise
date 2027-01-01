# Buffer → Feed

Buffer ist die eine Quelle für Instagram **und** den Feed in The Equinsider. Die App holt Beiträge aus Buffer, legt sie als **Entwurf** an und zeigt sie erst nach Freigabe unter `/admin/content`.

## Einrichten (Railway, Service «web» → Variables)

| Variable | Bedeutung |
|---|---|
| `BUFFER_API_KEY` | Buffer → Settings → API → Schlüssel erstellen. Nie in den Chat oder ins Repo. |
| `ADMIN_EMAILS` | Deine E-Mail(s), Komma-getrennt. Nur diese Konten sehen `/admin/content`. |
| `BUFFER_CHANNEL_IDS` | Optional. Kanal-IDs, Komma-getrennt. Ohne Angabe werden alle verbundenen Instagram-Kanäle gelesen. |
| `BUFFER_ORG_ID` | Optional. Sonst die erste Organisation des Schlüssels. |
| `CRON_SECRET` | Optional, für den automatischen Abgleich (unten). |

Danach `/admin/content` öffnen und «Jetzt aus Buffer laden» drücken.

## Was aus der Caption gelesen wird

1. **Titel** = erste Zeile (oder erster Satz, wenn die Zeile sehr lang ist).
2. **Text** = die Absätze danach. Zeilen wie «Link in Bio» werden entfernt.
3. **Quellen** = alles ab einer Zeile, die mit `Quellen:` (auch `Sources:`, `Studien:`) beginnt. Pro Zeile eine Quelle, mit oder ohne Link: `• Bulmer et al. 2019 https://…`
4. **Hashtags** am Ende werden abgetrennt und nicht im Feed gezeigt.

**Ohne «Quellen:»-Zeile lässt sich ein Beitrag nicht freigeben.**

## Buffer-Tags steuern das Ranking

Tags in Buffer (Organisation-weit) im Format `schlüssel:wert`:

| Tag | Beispiele |
|---|---|
| `bedarf:` | energie, kondition, fell, wasser, heikel, kosten, gewicht, raufutter |
| `saison:` | winter, frühling, sommer, herbst |
| `arbeit:` | ruhe, leicht, mittel, intensiv |
| `futter:` | heu, gras, pellets, müesli, mash |
| `haltung:` | box, paddock, gemischt |
| `senior` | nur für ältere Pferde |
| `reihe:` / `thema:` | `reihe:Mythos-Check`, `thema:Hafer` wird zu «MYTHOS-CHECK · HAFER» |

Ohne `bedarf:` wird der Beitrag allen gezeigt. **«Tierärztlich geprüft» und «KI-unterstützt» setzt nur die Redaktion in der Admin-Seite**, nie ein Tag.

## Regeln

- Nichts geht automatisch live. Entwürfe sind für Nutzer nicht erreichbar.
- Wird ein Beitrag in Buffer nachträglich geändert, **bleibt der freigegebene Text unverändert**. Der Beitrag wird als «In Buffer geändert, bitte prüfen» markiert.
- Bilder und Videos werden direkt von Buffer geladen (nicht kopiert). Ob die Adressen dauerhaft gültig bleiben, ist nicht bestätigt. Prüft, ob ältere Beiträge noch laden.
- Buffer-Limits: Free 150 Anfragen / 15 Min, 600 / Tag. Ein Abgleich braucht etwa 3 bis 8 Anfragen.
- Buffer kennt bei uns nur Lesen. Die App legt nichts in Buffer an.

## Automatischer Abgleich

Ein Zeitplan (z. B. Railway Cron) ruft alle 30 Minuten auf:

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<eure-domain>/api/cron/buffer
```
