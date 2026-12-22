# Hosten op de Mac Mini met Tailscale

De app draait op de Mac Mini en is via Tailscale veilig te bereiken vanaf de iPad.
Hij is **niet** vanaf het open internet bereikbaar.

Er is ook een openbare versie voor iedereen, op GitHub Pages: zie
[Openbare versie op GitHub Pages](#openbare-versie-op-github-pages) onderaan.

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

Het adres is dan `https://<mac-mini>.<tailnet>.ts.net:8446`, met de naam van je eigen Mac Mini
en tailnet. Het precieze adres staat in `tailscale serve status`, met `(tailnet only)` erachter.
Deze instelling blijft bewaard, ook na een herstart.

Weer uitzetten: `tailscale serve --https=8446 off`.

## 3. Op de iPad zetten

1. Zet Tailscale aan op de iPad.
2. Open het adres uit stap 2 (`https://<mac-mini>.<tailnet>.ts.net:8446`) in **Safari** (let op de `:8446`).
3. Tik op het deel-icoon en kies **Zet op beginscherm**.
4. Open de app vanaf het beginscherm. Hij opent schermvullend, zonder Safari-balken.

Na de eerste keer werkt de app ook **offline**, dus ook als Tailscale even uit staat. De voortgang
staat op de iPad zelf en wordt automatisch als back-up naar de Mac Mini gestuurd zodra die bereikbaar is.

Speel je op meer apparaten, dan houdt de server met een versienummer bij welke voortgang het nieuwst is.
Een apparaat dat nog openstond kan die niet overschrijven. Hebben twee apparaten los van elkaar gespeeld,
dan blijft het huis van de server staan, wordt het geleerde samengevoegd en komen de verdiende muntjes erbij.
De versie die niet doorging, blijft als extra kopie bewaard (ouderscherm, tabblad Back-up).

## Updates uitrollen

```bash
./scripts/deploy.sh
```

Dit haalt de nieuwste code op, draait de tests, bouwt de app en herstart de server. In de opvang
verschijnt dan de knop **"Nieuwe versie! Tik om bij te werken"**.

## Handig om te weten

| Wat | Waar |
|---|---|
| Adres (alleen tailnet) | `https://<mac-mini>.<tailnet>.ts.net:8446` → `127.0.0.1:3000` (zie `tailscale serve status`) |
| Back-up van de voortgang | `data/speler.json` (neem mee in je Time Machine-back-up) |
| Serverlog | `logs/server.log` |
| Server herstarten | `launchctl kickstart -k gui/$(id -u)/nl.tafelspel` |
| Server stoppen | `launchctl bootout gui/$(id -u)/nl.tafelspel` |
| Stijlproef bekijken | open de app met `#stijl` achter het adres |

## Openbare versie op GitHub Pages

Naast de versie op de Mac Mini kan het spel ook openbaar online staan, op
**https://erik-groot.github.io/rekentafels-game/**. Die versie heeft geen server: de voortgang
staat alleen op het apparaat van wie speelt. Iedereen die het spel opent, heeft dus vanzelf een
eigen opvang, en er komt nooit iets op de Mac Mini terecht. Back-ups maken ouders zelf, via
**Voor ouders → Back-up → Back-up downloaden**.

### Eenmalig instellen

1. Zet de repo op openbaar: **Settings → General → Danger Zone → Change visibility → Public**.
   GitHub Pages is alleen gratis voor openbare repo's.
2. Kies bij **Settings → Pages → Build and deployment → Source** voor **GitHub Actions**.
3. Start de workflow **GitHub Pages** onder **Actions → GitHub Pages → Run workflow**, of push naar `main`.

### Hoe het werkt

- Bij elke push naar `main` draait `.github/workflows/pages.yml`: tests, typecheck, en dan
  `npm run build:pages`. Dat bouwt de app met het pad `/rekentafels-game/` en zonder server-sync
  (`VITE_SYNC=off`), en zet hem op GitHub Pages.
- De versie op de Mac Mini verandert niet: `npm run build` en `./scripts/deploy.sh` bouwen nog
  steeds voor `/`, met back-up naar de server.
- Een nieuwe versie staat binnen een paar minuten online. GitHub Pages laat bestanden tot 10
  minuten in de cache staan, dus de knop **"Nieuwe versie!"** kan iets later verschijnen.
- Zelf proberen: `npm run build:pages` en dan de map `dist/` serveren onder `/rekentafels-game/`.
