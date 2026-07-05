# Command Center — Persönliches Dashboard

Tägliches Command Center: Wetter, Termine, offene Aufgaben, Business-Fortschritt und
Dart-Sparte auf einen Blick. Läuft komplett lokal (`npm run dev`), keine Cloud nötig.

## Schnellstart

```bash
cd dashboard
npm install
cp .env.local.example .env.local   # Keys eintragen (siehe Kommentare in der Datei)
npm run dev                         # → http://localhost:3000
```

Ohne Keys startet die App trotzdem — Wetter und Business-Tracker funktionieren sofort,
die übrigen Widgets zeigen an, welcher Eintrag in `.env.local` noch fehlt.

Produktiv-Build (schneller): `npm run build && npm start`

## Module

| Modul | Quelle | Offline |
|---|---|---|
| 🌤️ Wetter | Open-Meteo (kein API-Key) | letzter Sync wird angezeigt |
| ☀️ Morgen-Briefing | Anthropic API (`claude-sonnet-4-6`) | letztes Briefing abrufbar |
| 📅 Termine | Google Calendar (OAuth2) | letzter Sync wird angezeigt |
| ✅ Business-To-Dos | Notion API | letzter Sync wird angezeigt |
| 📈 Setter-Business | lokale SQLite | ✔ komplett offline |
| 🎯 Dart-Sparte | Notion + lokale SQLite | Checkliste gecacht, Notizen offline |
| ❤️ 📊 🏠 | Platzhalter (Gesundheit, Aktien, Immobilien) | — |

**Offline-Verhalten:** Module ohne Internet zeigen ein „offline · Stand …"-Badge mit dem
Zeitpunkt des letzten erfolgreichen Syncs, statt zu crashen. Lokale Module (Business,
Dart-Notizen) funktionieren immer.

## Einrichtung der Integrationen

Alle Schritte stehen als Kommentare in `.env.local.example`:

- **Google Calendar:** OAuth-Client (Typ „Webanwendung") in der Google Cloud Console,
  Redirect-URI `http://localhost:3000/api/calendar/callback`. Danach im Dashboard auf
  „Mit Google Calendar verbinden" klicken — Tokens landen in der lokalen SQLite-DB und
  werden serverseitig automatisch erneuert. Business-Kalender über
  `GOOGLE_BUSINESS_CALENDAR_IDS` markieren (blauer Punkt = Business, grün = privat).
- **Notion:** Interne Integration anlegen, Secret in `NOTION_TOKEN`, beide Datenbanken
  mit der Integration teilen, IDs in `NOTION_DART_DB_ID` / `NOTION_BUSINESS_DB_ID`.
  Checkbox-Properties lassen sich direkt im Dashboard abhaken.
- **Briefing (optional):** `ANTHROPIC_API_KEY` setzen. Der Button „Briefing erstellen"
  fasst Kalender + Wetter + offene Aufgaben + Business-Stand zusammen.

## Architektur

```
dashboard/
├── modules.config.ts        ← zentrale Modul-Registry (Widgets, Icons, Reihenfolge)
├── modules/<name>/          ← ein Ordner pro Modul (Widget + Service-Logik)
├── app/api/<name>/          ← API-Route(n) pro Modul (Secrets nur hier, nie im Client)
├── lib/
│   ├── db.ts                ← gemeinsame SQLite-DB, per-Modul-Migrationen
│   ├── cache.ts             ← Offline-Cache (liveWithFallback)
│   ├── module-types.ts      ← Plugin-Vertrag (ModuleDefinition)
│   ├── useModuleData.ts     ← gemeinsamer Daten-Hook für Widgets
│   └── WidgetFrame.tsx      ← einheitlicher Widget-Rahmen inkl. Offline-Badge
└── data/dashboard.db        ← lokale Daten (gitignored)
```

### Neues Modul hinzufügen (ohne Umbau)

1. `modules/<name>/Widget.tsx` — Client-Komponente, gerne mit `WidgetFrame` + `useModuleData`
2. Bei Bedarf `app/api/<name>/route.ts` — Live-Daten über `liveWithFallback('<name>', …)`
   laufen automatisch durch den Offline-Cache
3. Bei Bedarf eigene Tabellen: `registerModuleTables([{ id: '<name>:001-…', sql: '…' }])`
   — kollidiert nie mit bestehenden Modulen
4. In `modules.config.ts` registrieren (`id`, `title`, `icon`, `order`, `Widget`) — fertig

Die Platzhalter Gesundheit/Aktien/Immobilien zeigen genau dieses Muster; zum Aktivieren
`enabled: true` setzen.

## Sicherheit

- Alle API-Keys/Secrets nur serverseitig (`.env.local`, gitignored), nie im Client-Bundle
- OAuth-Tokens in der lokalen SQLite-DB (`data/dashboard.db`, gitignored) — kein
  localStorage/sessionStorage für sensible Daten
- Token-Refresh ausschließlich in Server-Routes

## Deployment (optional)

Lokal ist der Standard. Für Vercel o.ä.: SQLite-Datei ist dort nicht persistent —
dann `DASHBOARD_DB_PATH` auf ein persistentes Volume legen oder bei lokalem Betrieb bleiben.
