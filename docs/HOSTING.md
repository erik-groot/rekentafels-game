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

De app krijgt een eigen HTTPS-poort, **8446**, en is alleen binnen het tailnet bereikbaar:

```bash
tailscale serve --bg --https=8446 http://127.0.0.1:3000
```

> **Niet** `tailscale serve --bg 3000` gebruiken. Dat zet de app op het hoofdadres (poort 443).
> Op de Mac Mini draait daar al een andere app, en dat adres staat via Funnel open voor het
> internet. Poort 8443 t/m 8445 zijn ook al in gebruik. Kijk vóór een wijziging altijd eerst met
> `tailscale serve status` welke poorten bezet zijn.

> Komt `tailscale` niet als commando? Bij de App Store-versie van Tailscale staat het hier:
> `/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg --https=8446 http://127.0.0.1:3000`

Het adres is dan **https://eriks-mac-mini.tail7562f2.ts.net:8446**. In `tailscale serve status`
staat het met `(tailnet only)` erachter. Deze instelling blijft bewaard, ook na een herstart.

Weer uitzetten: `tailscale serve --https=8446 off`.

## 3. Op de iPad zetten

1. Zet Tailscale aan op de iPad.
2. Open **https://eriks-mac-mini.tail7562f2.ts.net:8446** in **Safari** (let op de `:8446`).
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
| Adres (alleen tailnet) | `https://eriks-mac-mini.tail7562f2.ts.net:8446` → `127.0.0.1:3000` |
| Back-up van de voortgang | `data/speler.json` (neem mee in je Time Machine-back-up) |
| Serverlog | `logs/server.log` |
| Server herstarten | `launchctl kickstart -k gui/$(id -u)/nl.tafelspel` |
| Server stoppen | `launchctl bootout gui/$(id -u)/nl.tafelspel` |
| Stijlproef bekijken | open de app met `#stijl` achter het adres |
