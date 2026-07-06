# 🎯 DartScorer

Lokale Dart-Zähler-App als PWA: läuft komplett offline auf Handy und Desktop, ohne Cloud und ohne Konto. Acht Spielmodi, realistische Bot-Gegner mit sechs Schwierigkeitsstufen, Statistiken mit Verlauf – und eine Plugin-Architektur, in der neue Modi andocken, ohne Bestehendes anzufassen.

## Starten

```bash
npm install
npm run dev        # Entwicklung: http://localhost:3000
```

Produktion (statischer Export, offline-fähig):

```bash
npm run build      # erzeugt out/
npm start          # serviert out/ (npx serve)
```

Auf dem Handy installieren: Seite im Browser öffnen → „Zum Startbildschirm hinzufügen“. Danach funktioniert alles ohne Netz (Service Worker cached App-Shell und Assets).

## Spielmodi

| Modus | Kurzbeschreibung |
|---|---|
| **X01** | 301/501/701/1001 · Single/Double/Master Out · Best of Legs & Sets · Finish-Vorschläge |
| **Cricket** | 15–20 + Bull, Standard und Cut-Throat, MPR-Tracking |
| **Around the Clock** | 1–20 (+Bull) der Reihe nach; Varianten: Singles, nur Doubles, nur Trebles |
| **Shanghai** | Punkte auf die Rundenzahl, S+D+T in einer Aufnahme = Sofortsieg |
| **Killer** | Eliminierungsmodus: eigenes Doppel macht zum Killer, Gegner-Doppel kostet Leben |
| **High-Low (Halve It)** | Ziel verfehlen halbiert die Punkte |
| **Bermuda Triangle** | 12 Runden feste Zielfolge inkl. Doppel/Triple/Bull, Verfehlen halbiert |
| **JDC Challenge** | Offizielle Junior-Darts-Corporation-Routine mit Notenskala (Weiß → Schwarz) |

## Score-Eingabe

Multiplikator zuerst (Double/Treble), dann Zahl – ein Tap pro Dart, automatischer Spielerwechsel nach 3 Darts. Undo nimmt jeden Wurf zurück (auch über Aufnahme- und Leg-Grenzen, implementiert als Replay der kompletten Wurfhistorie). Große Buttons für einhändige Bedienung am Board.

## Bot-Gegner

Die Bot-Engine (`src/modules/bot/`) simuliert echtes Wurfverhalten: Sie zielt auf einen Punkt der Scheibe (reale Board-Geometrie in mm) und streut den Treffer mit einer 2D-Gauß-Verteilung. Checkout-Logik inklusive: Bei 40 Rest zielt der Bot auf D20, krumme Reste stellt er sich sinnvoll (z. B. über die bevorzugten Leaves 32/40/36).

Alle Schwierigkeitsparameter liegen in **`src/modules/bot/bot.config.ts`** – per Simulation kalibriert (`npm run test:bots`):

| Stufe | Sigma | 3-Dart-Average (simuliert) |
|---|---|---|
| Anfänger | 34 mm | ≈ 22 |
| Kneipenspieler | 22 mm | ≈ 36 |
| Vereinsspieler | 15 mm | ≈ 54 |
| Fortgeschritten | 10,5 mm | ≈ 72 |
| Halbprofi | 8 mm | ≈ 88 |
| Profi | 6,3 mm | ≈ 101 |

## Statistik

Nach jedem Spiel: Average, Checkout-Quote, höchstes Finish, 180er, 26er, beste Aufnahme (modusabhängig). Unter **Statistik**: Verlauf der Kern-Metrik pro Modus als Diagramm, Spielhistorie, Siege – strikt nach Spielmodus getrennt, da Averages zwischen Modi nicht vergleichbar sind. Spielerprofile für Mehrspieler am selben Gerät; Backup als JSON-Export/-Import in den Einstellungen. Alles in IndexedDB, nichts verlässt das Gerät.

## Architektur

```
src/
├── app/                      # Next.js App Router (statischer Export)
├── components/               # Keypad, MatchRunner, GameSetup, TrendChart
├── config/games.config.ts    # ⭐ Zentrale Modus-Registry
├── core/
│   ├── types.ts              # GameModule/GameEngine-Verträge, Dart, Events
│   ├── board.ts              # Reale Dartboard-Geometrie (mm)
│   └── useMatch.ts           # Match-Controller: Historie + Replay-Undo
├── lib/                      # IndexedDB-Datenschicht, Sounds
└── modules/
    ├── bot/                  # Wiederverwendbare Bot-Engine + bot.config.ts
    └── games/<modus>/        # Ein Ordner pro Spielmodus: engine + Screen + Metadaten
```

**Neuen Spielmodus ergänzen:** Ordner unter `src/modules/games/<name>/` anlegen, `GameModule` implementieren (pure `GameEngine` + Screen-Komponente + Options-Schema) und in `games.config.ts` registrieren – eine Zeile. Setup-UI, Keypad, Bot-Schleife, Undo, Sounds und Persistenz kommen automatisch vom `MatchRunner`. Engines sind pure Reducer über die Wurfhistorie; dadurch ist Undo in jedem Modus korrekt und Engines lassen sich headless testen (`npm run test:games`).

## Tests

```bash
npm run test:games   # Bots spielen jeden Modus komplett durch (Smoke-Test)
npm run test:bots    # Kalibrierungs-Check der Bot-Averages (400 Legs/Stufe)
```

---

*Hinweis: Die frühere Focus-Timer-App liegt unverändert unter `legacy/focus-timer/`.*
