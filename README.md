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

Met `#stijl` achter het adres open je de stijlproef: alle kleuren, dieren en inrichting op één pagina.

## Opbouw

| Map | Inhoud |
|---|---|
| `src/lib/` | Spelkern: rondes, beloningen, opslag/back-up, geluid |
| `src/components/animals/` | Babydieren als SVG (met knipperen, hupje en hartjes) |
| `src/components/decor/` | Inrichting: mandje, kussen, plant, wol |
| `src/components/room/` | Verblijven (nu: de Knuffelhoek) |
| `src/screens/` | Opvang, rekenscherm en stijlgids |
| `server/` | Kleine Node-server: serveert de app en bewaart een back-up |
| `scripts/` | Installeren en uitrollen op macOS, iconen maken |
