# Hosten op de Mac Mini met Tailscale

De app draait op de Mac Mini en is via Tailscale veilig te bereiken vanaf de iPad.
Hij is **niet** vanaf het open internet bereikbaar.

## Wat je nodig hebt

- **Mac Mini:** Node.js 22 of nieuwer (`brew install node@22`), git, en de Tailscale-app (ingelogd).
- **iPad:** de Tailscale-app uit de App Store, ingelogd op hetzelfde tailnet.
- **Tailscale-beheer:** in de [admin console](https://login.tailscale.com/admin/dns) moeten **MagicDNS** en **HTTPS Certificates** aanstaan. Die heb je nodig voor het HTTPS-adres; zonder HTTPS werkt een PWA niet.

## 1. Installeren (eenmalig)

```bash
git clone https://github.com/erik-groot/rekentafels-game.git
cd rekentafels-game
./scripts/install-macos.sh
```

Dit script:

- installeert de pakketten en bouwt de app;
- zet een launchd-service `nl.tafelspel` neer, zodat de server altijd draait, ook na een herstart;
- laat de server alleen luisteren op `127.0.0.1:3000`, dus niet op je thuisnetwerk.

## 2. Via Tailscale beschikbaar maken (eenmalig)

```bash
tailscale serve --bg 3000
```

> Komt `tailscale` niet als commando? Bij de App Store-versie van Tailscale staat het hier:
> `/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg 3000`

Met `tailscale serve status` zie je het adres, iets als
`https://mac-mini.jouw-tailnet.ts.net`. Deze instelling blijft bewaard, ook na een herstart.

## 3. Op de iPad zetten

1. Zet Tailscale aan op de iPad.
2. Open het `https://…ts.net`-adres in **Safari**.
3. Tik op het deel-icoon en kies **Zet op beginscherm**.
4. Open de app vanaf het beginscherm. Hij opent schermvullend, zonder Safari-balken.

Na de eerste keer werkt de app ook **offline**, dus ook als Tailscale even uit staat. De voortgang
staat op de iPad zelf en wordt automatisch als back-up naar de Mac Mini gestuurd zodra die bereikbaar is.

## Updates uitrollen

```bash
./scripts/deploy.sh
```

Dit haalt de nieuwste code op, draait de tests, bouwt de app en herstart de server. In de opvang
verschijnt dan de knop **"Nieuwe versie! Tik om bij te werken"**.

## Handig om te weten

| Wat | Waar |
|---|---|
| Back-up van de voortgang | `data/speler.json` (neem mee in je Time Machine-back-up) |
| Serverlog | `logs/server.log` |
| Server herstarten | `launchctl kickstart -k gui/$(id -u)/nl.tafelspel` |
| Server stoppen | `launchctl bootout gui/$(id -u)/nl.tafelspel` |
| Stijlproef bekijken | open de app met `#stijl` achter het adres |
