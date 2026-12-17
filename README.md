# Dierenopvang Tafels

Een rekenspel voor de iPad: oefen de tafels van 1 t/m 10, verdien muntjes en bouw je eigen
opvang voor babydieren. Het draait als PWA vanaf een Mac Mini en is via Tailscale bereikbaar.

- **Plan en leercurve:** [PLAN.md](PLAN.md)
- **Hosten op de Mac Mini:** [docs/HOSTING.md](docs/HOSTING.md)

## Ontwikkelen

```bash
npm install
npm run dev      # ontwikkelserver met hot reload (ook bereikbaar in je netwerk)
npm test         # tests van de rekenkern en het bewaren
npm run check    # typecheck
npm run preview  # productiebuild + server op http://127.0.0.1:3000
```

Handige adressen:

- `#stijl` opent de stijlproef: alle dieren, spullen en verblijven op één pagina.
- `#demo` speelt in een apart demoprofiel met 2000 muntjes, om alles uit te proberen zonder de echte voortgang te veranderen.

## Opbouw

| Map | Inhoud |
|---|---|
| `src/lib/` | Spelkern: rondes, beloningen, catalogus, koop- en inrichtregels, opslag/back-up, geluid |
| `src/art/animals/` | Babydieren als SVG |
| `src/art/decor/` | Meubels en buitenspullen |
| `src/art/scenes/` | Kamers, buitenverblijven en het hele dierenhuis |
| `src/components/` | Knoppen, panelen, cijfertoetsenbord en andere UI-onderdelen |
| `src/screens/` | Huis, kamer, winkel, rekenscherm en stijlgids |
| `server/` | Kleine Node-server: serveert de app en bewaart een back-up |
| `scripts/` | Installeren en uitrollen op macOS, iconen maken |
