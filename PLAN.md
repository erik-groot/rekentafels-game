# Plan: tafelspel met babydierenopvang

Een rekenspel voor de iPad (groep 4) waarin je met tafelsommen muntjes verdient en daarmee je eigen opvang voor babydieren opbouwt.

---

## 1. Ontwerpprincipes

1. **Leren eerst, spel als beloning.** Elke ronde is kort (10 sommen, 2 à 3 minuten). Daarna mag ze bouwen in de opvang. Muntjes verdien je alleen met rekenen.
2. **Nooit straffen.** Een fout antwoord kost niets. Je ziet het goede antwoord met een plaatje, en die som komt later terug. Dieren worden nooit ziek, verdrietig of weggehaald als ze een paar dagen niet speelt (geen schuldgevoel).
3. **Eerlijke beloningen.** Je kunt niets kopen met echt geld en er zijn geen gokelementen. Een "verrassingsei" verdien je alleen met een doel, en je weet vooraf wat erin kan zitten.
4. **Snel en soepel op de iPad.** Grote knoppen, een eigen cijfertoetsenbord (niet het iOS-toetsenbord), werkt offline, laadt in een tel en draait op 60 fps.
5. **Mooi en consequent.** Eén zachte, ronde "kawaii"-stijl met pastelkleuren voor alle dieren, kamers en knoppen.

---

## 2. De leercurve

### 2.1 Stappen per tafel
Elke tafel (1 t/m 10) begint met een **uitleg**, daarna kun je vrij **oefenen**, en dan volgen
5 officiële stappen op weg naar het diploma (4 bij de tafels van 1 en 10, die Slim rekenen
overslaan). Elke stap levert 1 tot 3 sterren op; **gehaald** is een stap met 2 sterren (hooguit
2 foutjes), Vlot met 1. Pas dan gaat de volgende stap open. Wat al eens sterren had, blijft open.

**Uitleg** (sinds dec 2026, in plaats van "Snappen"): een korte les van vijf stapjes die je zelf
aantikt, met een knop om voor te lezen (stem van de iPad).

1. *Wat betekent keer?* Tik groepjes erbij: 1, 2, 3 groepjes van 4 → 3 × 4 = 12. Het eerste getal
   is hoeveel groepjes, het tweede hoeveel er in elk groepje zitten.
2. *Steeds 4 erbij.* Spring tien keer over de getallenlijn; elke sprong is een groepje erbij.
3. *Omdraaien mag.* Een rijtjesplaat die je omdraait: 3 rijtjes van 4 = 4 rijtjes van 3.
4. *Handig trucje* voor die tafel, stap voor stap (×2 het dubbele, ×4 twee keer verdubbelen,
   ×5 de helft van ×10, ×9 keer 10 en er één af, enzovoort; zie `src/lib/lesson.ts`).
5. *Nu jij!* Vier sommen met plaatjes, kies het antwoord. Fout? Dan een hint en nog eens proberen.

Klaar is klaar: de uitleg telt als gehaald (er zijn geen sterren om te jagen) en opent de eerste
officiële stap.

| Stap | Naam | Wat | Voorbeeld |
|---|---|---|---|
| 1 | **Op volgorde** | De tafel van boven naar beneden | 1×4, 2×4, 3×4 … |
| 2 | **Slim rekenen** | Een som uitrekenen met een som die je al weet (sinds dec 2026) | "Je weet 5 × 7 = 35. Hoeveel is 6 × 7?" |
| 3 | **Door elkaar** | Dezelfde tafel, willekeurige volgorde, met een knop "Hoe dan?" | 7×4, 2×4, 9×4 … |
| 4 | **Omgekeerd** | Ontbrekend getal (een opstapje naar delen) | ? × 4 = 28 |
| 5 | **Vlot** | Door elkaar en snel (een bliksemster bij antwoord binnen ~4 s), met "Hoe dan?" | geen klok; je ziet je eigen vorige keer |

**Slim rekenen** (zoals Pluspunt en De wereld in getallen, en het onderzoek naar afgeleide
strategieën in `reports/Tafels echt begrijpen in groep 4.md`): 10 sommen.
- 6 **afleidsommen** voor 3, 4, 6, 7, 8 en 9 groepjes, met een rechthoek van stippen in twee
  stukken: vanuit 2× (plus een groepje, of verdubbelen), 4× (verdubbelen), 5× (plus) of 10×
  (een groepje eraf).
- 2 keer **zelf splitsen**: tik tussen twee rijen, het spel laat beide stukken zien, jij telt op.
- 2 keer **omdraaien**: "Je weet 2 × 7 = 14. Hoeveel is 7 × 2?", met een plaatje dat een
  kwartslag draait.
- Deze sommen tellen niet mee voor de beheersing per som (je rekent ze met hulp uit).

**"Hoe dan?"** (Door elkaar en Vlot): na 3 seconden te tikken. Je ziet de steunsom en de
rechthoek, niet het antwoord. Een goed antwoord met hulp brengt de som niet in een hoger bakje.

**Na een fout:**
- De rechthoek gesplitst zoals de strategie, met één zin per aantal groepjes ("5 × 7 = 35.
  Nog één groepje van 7 erbij: 35 + 7 = 42."). Bij 7 × 2 draai je om naar 2 × 7.
- Bij plus in plaats van keer, of één groepje ernaast, een extra zin.
- De som komt **meteen** terug, met de zin klein erbij (telt niet als extra fout), en aan het
  eind van de ronde nog eens.
- Zat de som al (bakje 3 of 4), dan eerst alleen het goede antwoord, met de uitleg achter
  "Hoe dan?".
- **Goed maar traag** (meer dan 6 s, bakje 0 t/m 2): "Zo gaat hij sneller: 5 × 7 = 35, plus 7."
  Hooguit 2 keer per ronde.

**Tafeldiploma:** gaat open als alle stappen gehaald zijn én elke som van de tafel in bakje 2
of hoger zit en op 2 verschillende dagen in één keer goed was. De ronde: de 10 sommen van de
tafel, 2 afleidsommen zonder plaatje en 2 keer omgekeerd (bij 1 en 10: 4 keer omgekeerd), alles
in één keer goed, zonder tijdslimiet. Dat levert een grote beloning op (zie §3).

**Bliksemdiploma:** komt vanzelf als na het diploma elke som in bakje 3 of hoger zit, op 3 dagen
goed was en gemiddeld binnen 4 seconden gaat. Dan weet je de tafel echt uit je hoofd.

**Vrij oefenen** (sinds dec 2026): naast de stappen heeft elke tafel twee oefenvormen die altijd
open zijn. Ze leveren geen sterren op, tellen niet mee voor het diploma of voor de beheersing per
som, en geven minder muntjes (zie §3.2).

| Oefenvorm | Wat |
|---|---|
| **Slepen** | Alle tien sommen staan op een kaart; de antwoorden liggen door elkaar in een bakje en sleep je naar de goede som (of tik een antwoord en dan de som). Een verkeerde plek: het antwoord gaat terug. |
| **Meerkeuze** | De tafel door elkaar; kies het goede antwoord uit vier. De foute keuzes lijken erop (de buren in de tafel, net ernaast). |

### 2.2 Volgorde van de tafels
Veel methodes doen in groep 4 eerst **1, 2, 10, 5**, daarna **3 en 4**, en in groep 5 **6, 7, 8 en 9**. Op het ouderscherm kun je de volgorde instellen, zodat het spel aansluit bij wat ze op school doet.

### 2.3 Gemengde levels
Je speelt een gemengd level vrij als de tafels erin minstens stap 3 hebben gehaald.

| Level | Tafels |
|---|---|
| Mix 1 | 1, 2, 10 |
| Mix 2 | 2, 5, 10 |
| Mix 3 | 1 t/m 5 en 10 |
| Mix 4 | 6 en 7 |
| Mix 5 | 8 en 9 |
| Mix 6 | 6 t/m 9 |
| Grote mix | alle tafels |
| Meesterlevel | alle tafels, vlot, ook omgekeerd |

Het voelt als een kaart met eilandjes of paadjes door de opvang: elk level is een plekje dat je ontgrendelt.

### 2.4 Slim herhalen (onder de motorkap)
- Elk van de 100 sommen (1×1 t/m 10×10) heeft een eigen **beheersingsniveau** (Leitner-bakjes 0 t/m 4) en een gemiddelde antwoordtijd.
- Een ronde bestaat voor ~70% uit sommen van het gekozen level en voor ~30% uit herhaling van sommen die ze nog lastig vindt of lang niet heeft gezien.
- Een fout antwoord komt meteen terug en aan het eind van de ronde nog één keer.
- Per som telt het spel ook op hoeveel **verschillende dagen** hij in één keer goed was: zo zie
  je of hij na een nacht slapen nog zit. Dat is nodig voor het diploma (2 dagen) en het
  bliksemdiploma (3 dagen).
- Het ouderscherm toont per tafel wat ze uit het hoofd weet, wat ze uitrekent en wat nog niet
  goed gaat, de lastigste sommen als paar (6 × 7 en 7 × 6) met de slimme manier, tips voor thuis
  en het aantal rondes per dag.
- `3×7` en `7×3` tellen apart, maar het spel laat zien dat ze bij elkaar horen ("omdraaisom").

---

## 3. Gamification en economie

### 3.1 Valuta
- **Muntjes** 🪙: de gewone munt, voor dieren, kamers en spulletjes.
- **Hartjes** 💗: verdien je met verzorgen (aaien, voeren, spelen). Ze verhogen de vriendschap met een dier, wat nieuwe animaties en accessoires vrijspeelt.
- **Sterren** ⭐ (per stap) en **diploma's**: laten de voortgang zien en ontgrendelen nieuwe gebieden.

Hoe de munt heet, kan je kind zelf kiezen. Dat is maar één instelling.

### 3.2 Beloningen (bijgesteld na de eerste testronde, december 2026)
| Gebeurtenis | Beloning |
|---|---|
| Goed antwoord | 1 muntje (niet in een stap die al 3 sterren heeft) |
| Bliksemantwoord (< ~4 s), alleen bij **Vlot** en het **Meesterlevel** | +1 muntje |
| Ronde klaar | +3 |
| Ronde foutloos | +5 en een confetti-moment |
| Reeks van 5 goed op rij | +2 |
| Nieuwe ster bij een stap | +5 |
| Een som gaat naar bakje 3 ("Deze zit!") | +2 |
| Een som is goed na minstens 2 dagen niet gezien ("Onthouden!") | +3 |
| (deze twee samen hooguit 10 per ronde) | |
| **Tafeldiploma** | +25 en een **bijzonder diplomadier** dat je niet kunt kopen |
| **Bliksemdiploma** | +15 en een bliksem bij de tafel |
| **3, 6 en 10 diploma's** | een **diplomagebouw** in het dorp (Regenbooghuis, Sterrenwacht, Kasteel), met een cadeau erin |
| Eerste ster op de grote mix / het meesterlevel | eenhoorntje / draakje |
| Uitleg klaar | +5, +5 extra als de sommen meteen goed waren, en de eerste keer +15 |
| Oefenrondje klaar (Slepen of Meerkeuze) | +5, en +5 extra als het foutloos was (geen muntjes per som, geen reeksen) |

Dag- en weekdoelen (cadeaukistjes, verrassingseieren) zijn op verzoek **niet** gebouwd.

Sinds eind dec 2026 belonen we **leerwinst** in plaats van aantallen: een stap die al 3 sterren
heeft, geeft alleen nog de +3 voor het afmaken (en de muntjes voor Deze zit! en Onthouden!).
Zo is een makkelijke ronde herhalen niet meer de snelste weg naar muntjes.

Een gewone ronde levert nu zo'n 15 à 25 muntjes op (eerst ongeveer het dubbele). Prijzen:
spullen 15 tot 110 muntjes (ongeveer 2,5× zo duur als eerst), dieren 45 tot 150 (ongeveer 1,4×),
kamers en gebouwen ongewijzigd (60 tot 600).

**Diplomadieren** zijn bijzondere varianten met een kostuum of effect, nooit te koop:

| Tafel | Dier |
|---|---|
| 1 | Regenboogkonijntje (kleurt door de hele regenboog) |
| 2 | Prinsessenkitten (kroon en cape) |
| 3 | Piratenpuppy (piratenhoed) |
| 4 | Feeënhertje (vleugeltjes en bloemenkrans) |
| 5 | Superbiggetje (cape en masker) |
| 6 | Astronautpinguïn (ruimtehelm) |
| 7 | Tovenaarsuiltje (tovenaarshoed en cape) |
| 8 | Gouden lammetje |
| 9 | Feestolifantje (feesthoedje en strik) |
| 10 | Sneeuwkoninkje (ijskroon, cape en sneeuwvlokjes) |

De dieren die eerst bij een diploma hoorden (egeltje, vosje, pinguïn, hertje, biggetje, otter,
uiltje, panda, olifantje, ijsbeertje) zijn nu gewoon te koop. Wie al diploma's had, krijgt de nieuwe
diplomadieren en -gebouwen bij het opstarten alsnog.

### 3.3 Het dierenhuis

> **Stand nu (dec 2026): huis = wonen, dorp = doen.** Het dierenhuis heeft 5 kamers (woonkamer,
> keuken, slaapkamer, speelkamer, zolder) en 6 buitenverblijven (tuin, weide, vijver, bos,
> Australië, erf). Elk verblijf heeft 3 plekjes, of 5 met een **uitbouw** (80 tot 150 muntjes,
> onder Bouwen). Er zijn **geen regels meer over wie waar woont**: elk dier mag in elke kamer en
> elk buitenverblijf, als er een plekje vrij is. In het dorp woont niemand meer; daar ga je naartoe
> om dingen te doen (zie §3.4). Wie uit een oud bestand nog dieren in het dorp had, verhuist bij het
> opstarten vanzelf naar huis (met een gratis erf of uitbouw als dat nodig is; anders "logeert" het
> dier tot je een plekje kiest). Er zijn 99 spullen om te kopen (45 voor de vloer, 20 voor de muur,
> 34 voor buiten) plus 8 cadeaus (3 diplomagebouwen, 5 van de Dorpspas), 24 dieren om te kopen en
> 12 dieren die je alleen verdient (10 diplomavarianten, 2 mixen).
>
> **Thuis kun je nu ook iets doen:** aaien, voeren uit je **mandje** (knop Mandje in elke kamer:
> sleep een ijsje, koekje of iets van de boerderij naar een dier), een geleerd kunstje zien als je
> een dier aantikt, en spullen aantikken: lampen gaan aan en uit, de piano speelt een deuntje, de
> fontein spuit en het aquarium bubbelt. De koning(in) van de dag draagt thuis een kroon.
>
> **Vrij inrichten (dec 2026):** spullen staan niet meer op vaste plekken. Met Inrichten sleep je ze
> uit je rugzak (onderin) naar elke plek in de kamer, en verschuif je wat er al staat. Laat je een
> meubel op de muur los, dan zakt het naar de vloer; een schilderij op de vloer gaat aan de muur
> hangen. Tik op iets om het te spiegelen of op te bergen, of sleep het terug naar de rugzak. De
> winkel heeft tabbladen Dieren, Binnen, Buiten en Bouwen; onder Binnen kies je Vloer of Muur, met
> kopjes per soort (Meubels, Voor de dieren, Speelgoed, ...).
> Oude bestanden met vaste plekken worden vanzelf omgezet.
>
> **Stand na stijlproef 2:** de opvang is nu een *dierenhuis*: een opengewerkt poppenhuis met
> vier kamers (woonkamer, keuken, slaapkamer, speelkamer) en vijf buitenverblijven (tuin, weide,
> vijver, bos, Australië). Je bouwt ze met muntjes, richt ze in met 17 spullen op vaste plekken, en
> koopt 9 soorten babydieren die elk in hun eigen soort verblijf wonen (eekhoorn en suikereekhoorn
> in het bos, kangoeroe en koala in Australië). De tekenstijl is volwassener ("verhalenboek")
> dan in stijlproef 1. Later uitbreiden: meer kamers, een extra huis of boerderij, meer dieren en
> spullen. De beschrijving hieronder is het oorspronkelijke idee.

#### Oorspronkelijk idee: de opvang
- **Start:** een leeg grasveldje met een klein huisje en één gratis baby (een konijntje).
- **Verblijven** bouw je één voor één. Elk verblijf heeft vaste plekken voor spulletjes, zodat het altijd netjes blijft:
  - Knuffelhoek: kitten, puppy, cavia
  - Weide: lammetje, veulen, kalfje, biggetje
  - Vijver: eendje, otter, kikkertje
  - Bos: vosje, egeltje, hertje, eekhoorntje
  - IJsland: pinguïn, zeehondje, ijsbeertje
  - Jungle: olifantje, panda, aapje, giraffe
- **Inrichting:** mandjes, kussens, speeltjes, planten, lampjes, behang en vloertjes, per verblijf in een eigen thema.
- **Verzorgen:** tik op een dier en het reageert (springt, knippert, maakt een geluidje). Voeren en spelen leveren hartjes op. Er zijn geen meters die leeglopen.
- **Dierenpaspoort:** elk dier krijgt een naam die zij kiest, met een fotootje en een vriendschapslevel. Ook een plakboek met alle dieren die je kunt verzamelen (silhouetten van dieren die je nog niet hebt).
- **Vrijspelen aan leren koppelen:** sommige verblijven vragen ook een diploma (de IJsland bijvoorbeeld de tafel van 3), zodat bouwen en leren samen oplopen.

### 3.4 Het dorp (dec 2026)

Het dorp is de plek om dingen te **doen**. Rekenen gebeurt hier licht en zonder druk: je verdient
er geen muntjes mee, en bij een fout antwoord krijg je een hint en probeer je het nog eens. Er lopen
geen meters leeg en niemand is ooit ziek of verdrietig; lekkers is een traktatie, geen plicht.

**Wandelgroepje.** Tik op Dorp en kies 3 dieren die meegaan ("Wie gaat er mee?"; de vorige keuze
staat klaar). Ze huppelen mee door de straat en staan in elk gebouw. Bij een activiteit kies je wie
er aan de beurt is.

**De straat**, van links naar rechts in de volgorde waarin je bouwt:

| Buurt | Gebouw | Prijs | Wat je er doet |
|---|---|---|---|
| Snoepstraat | IJssalon | 150 | Een ijsje maken (hoorntje of bakje, tot 3 bolletjes uit 6 smaken, een topping) en **afrekenen**: groepjes muntjes tellen ("3 bolletjes van 2 muntjes"). Geven of in je mandje. |
| | Bakkerij | 250 | Koekjes bakken: kies een vorm, leg **rijen koekjes** op de bakplaat ("3 rijen van 4") en zeg hoeveel het er zijn, de oven in, versieren. Eén plaat kost 5 muntjes. |
| Zorgplein | Dierenarts | 300 | Een check-up: **wegen** op de balansweegschaal met gewichtjes van een tafel die ze al kent ("4 gewichtjes van 2 kilo"), meten tegen de meetlat, naar het hartje luisteren, oortjes en tandjes kijken, en een sticker. Eén keer per dier per dag. |
| | Dierenkapper | 350 | Wassen met de spons, afspoelen, föhnen, borstelen, en een **accessoire** kiezen (14 stuks: strikjes, bloemetje, petje, strohoed, brilletjes, sjaaltje, bandana, ...). Een accessoire koop je één keer; daarna mag elk dier hem op. |
| Speelkwartier | Speeltuin | 400 | Een maatje naar de schommel, glijbaan, wip (met z'n tweeën) of zandbak slepen. In de zandbak vind je soms een lolly voor je mandje. |
| | Gymzaal | 450 | **Kangoeroesprongen** over een rij tegels: het dier springt telkens de tafel verder en jij tikt waar het landt. Aan het eind een medaille (goud bij foutloos, anders zilver). |
| | School | 500 | De juf doet een kunstje voor in stapjes (pootje, draaien, springen, buigen); jij tikt ze na. Zes kunstjes; een dier leert er een per vriendschapsniveau. |
| Dorpsrand | Bibliotheek | 550 | Zes **voorleesboekjes** waarin je eigen maatjes met hun naam de hoofdrol spelen, met plaatjes en voorlezen. Een uitgelezen boekje krijgt een ster op de kaft. |
| | Boerderij | 600 | Eitjes rapen, wortels trekken, appels en aardbeien plukken: gratis voor je mandje, één keer per dag. |
| Diplomaplein | Regenbooghuis | 3 diploma's | Een dier in het wolkenbed leggen en zijn **droom** zien (ijs, koekjes, vliegen, de maan, een regenboog). |
| | Sterrenwacht | 6 diploma's | **Sterren verbinden** in tafelsprongen (4, 8, 12, ...) tussen losse sterren door, tot er een sterrenbeeld verschijnt (kat, vis, konijn, vogel, ster). |
| | Kasteel | 10 diploma's | Feest! Kies een **koning(in) van de dag** voor de troon; die draagt de rest van de dag een kroon. |

In elk gebouw staat een **winkelier** (een volwassen dier met een eigen hoedje of jas) die in een
tekstwolkje vertelt wat je kunt doen; met het luidsprekertje wordt het voorgelezen. De sommen komen
uit tafels die ze al geoefend heeft, met 1, 2, 5 en 10 als begin.

**Hartjes en vriendschap.** Hartjes komen van aaien, voeren, verzorgen en spelen, met per dier per
dag een grens. Zit een dier vol, dan zegt het "Ik zit vol, morgen weer!" en blijft het lekkers in je
mandje. Een dier leert pas een nieuw kunstje als het je beter kent.

**Ontdekken en verzamelen.**
- **Lievelingseten:** elk dier heeft een eigen lievelingsijs en -koekje (vast per dier, niet per
  soort). Geef je het, dan krijgt het sterretjesogen, doet het een dansje en komen er dubbel zoveel
  hartjes. Daarna staat het in het paspoort.
- **Paspoort** (in het plakboek): lievelingseten, accessoires (aan- en uitdoen), kunstjes (tik om ze
  te laten zien), gewicht, lengte en stickers van de dierenarts, en medailles van de gymzaal. Wat nog
  niet ontdekt is, zegt waar je het vindt.
- **Dorpspas:** een stempelkaart met per buurt een rij stempels voor iets wat je voor het eerst doet
  ("Eerste ijsje", "Lievelingsijs gevonden", "Op de weegschaal", ...). Een volle rij levert een
  cadeau voor je huis op dat je niet kunt kopen (ijslamp, hartjesmand, bekerkast, moestuin,
  sterrenslinger).

---

## 4. Techniek

| Onderdeel | Keuze | Waarom |
|---|---|---|
| Framework | **Svelte 5 + TypeScript + Vite** | Kleine bundel, erg snel, ingebouwde overgangen en animaties |
| Graphics | **SVG-componenten** en CSS/Web Animations | Scherp op Retina, kleine bestanden, makkelijk te animeren en in te kleuren |
| Opvangscène | DOM/SVG met gelaagde scène (lucht, achtergrond, verblijf, dieren) | Ruim snel genoeg. PixiJS alleen als het later nodig blijkt |
| Geluid | Web Audio API en korte geluidseffecten | Muntjes, "goed!", dierengeluidjes. Muziek optioneel en uit te zetten |
| Opslag | **localStorage** op de iPad, plus **back-up/sync naar de Mac Mini** | iOS kan opslag van websites opruimen. De server-back-up voorkomt dat haar opvang kwijtraakt. Een versienummer voorkomt dat een oud apparaat nieuwere voortgang overschrijft (`src/lib/sync.ts`, `server/app.js`) |
| Server | Kleine Node-server (Hono) die de app serveert en `/api/save` met JSON-bestanden | Eén proces op de Mac Mini, ook voor het ouderdashboard |
| PWA | `vite-plugin-pwa`: manifest, service worker, offline, liggende modus, schermvullend | Op het beginscherm voelt het als een echte app |
| Testen | Vitest voor de rekenkern en beloningen, Playwright voor iPad-schermafmetingen | De leerlogica moet kloppen |

### Hosting met Tailscale
1. Op de Mac Mini: Node 22 (of Docker), en Tailscale aan.
2. App starten op poort 3000 (met launchd, zodat hij na een herstart vanzelf weer draait).
3. `tailscale serve --bg 3000` levert `https://<mac-mini>.<tailnet>.ts.net` op, met een echt HTTPS-certificaat. Dat is nodig voor een PWA en service worker.
4. iPad: Tailscale-app installeren en inloggen, dan in Safari *Deel → Zet op beginscherm*.
5. Werkt Tailscale even niet? Dan draait de app gewoon offline vanaf de iPad en synchroniseert hij later.

Updates uitrollen: `git pull && npm run build` op de Mac Mini (of een klein deploy-script). De PWA meldt een update en laadt de nieuwe versie bij de volgende start.

---

## 5. Visuele assets: de belangrijkste keuze

| Route | Plus | Min |
|---|---|---|
| **A. Ik teken alles als SVG** (kawaii: rond, pastel, grote ogen, blosjes) | Volledig consequent, haarscherp, animeerbaar (knipperen, oren, staart), gratis, snel aan te passen | Vlakke illustratiestijl, geen geschilderde look |
| **B. AI-gegenereerde illustraties** (beeldmodel naar keuze) | Rijker en "schilderachtiger" | Consistentie tussen tientallen dieren is lastig, achtergronden moeten eruit, minder makkelijk te animeren |
| **C. Gekocht asset pack** (itch.io / Creative Market, ~€10–40) | Professioneel getekend | Je bent afhankelijk van welke dieren erin zitten, en de licentie moet je checken |

**Advies:** begin met **A**. Alle assets staan in één manifest (`assets.ts`), dus elk dier of verblijf kun je later los vervangen door B of C. Voor route B kan ik een stijlgids met vaste prompts maken, plus een script dat afbeeldingen bijsnijdt, de achtergrond verwijdert en ze naar WebP omzet.

Vóór de rest bouwen we eerst een **stijlproef**: drie babydieren, één verblijf en het somscherm. Daarmee kunnen jullie (en je kind!) de stijl goedkeuren.

---

## 6. Fasering

| Fase | Inhoud | Resultaat |
|---|---|---|
| **0. Fundament** ✅ | Projectopzet, PWA, server, deploy-script, Tailscale-instructies | Lege app staat op de iPad |
| **1. Stijlproef** ✅ | Kleurenpalet, lettertype, 3 dieren, 1 verblijf, somscherm, cijfertoetsenbord | Stijl goedgekeurd |
| **2. Rekenkern** ✅ | Sommengenerator, 5 stappen per tafel, beheersing per som, rondes, sterren | Speelbaar oefenen van alle tafels |
| **3. Opvang MVP** ✅ | Muntjes, winkel, 2 verblijven, ~8 dieren, plaatsen van spulletjes, tikken en reageren | De kern-loop werkt: rekenen, verdienen, bouwen |
| **4. Doelen** ✅ | Diploma's, exclusieve dieren, plakboek en paspoort (dag- en weekdoelen geschrapt) | Langetermijnmotivatie |
| **5. Uitbreiden** ✅ | 9 verblijven, het dorp met 9 gebouwen, 26 dieren, 99 spullen die je vrij neerzet, gemengde levels | Inhoud voor heel groep 4 en 5 |
| **6. Ouderdeel** ✅ | Ouderscherm (achter een volwassenensom): tafelvolgorde, heatmap van lastige sommen, back-up/herstel | Je ziet waar ze staat |
| **7. Polish** ✅ | Geluid, muziek, welkomstuitleg, staande weergave, lazy laden. Nog te doen: testen op de echte iPad | Af en mooi |
| **8. Het dorp om te doen** ✅ | Huis = wonen (uitbouw, zolder, erf, geen woonregels), wandelgroepje, mandje en voeren, Dorpspas, een activiteit in elk dorpsgebouw (§3.4), paspoort, aantikbare spullen | Je kunt in het dorp echt iets doen |
| **9. Na de grote test (dec 2026)** ✅ | Veilig bewaren op meer apparaten, geen voorstel op slot, sommenscherm rechtop, aankoop ongedaan maken, muis en toetsenbord, melding op telefoons. Zie `reports/App test december 2026/`. Bewust niet: iPhone-indeling, toetsenbord in het getekende huis, echte gewichten bij de dierenarts | Bevindingen verwerkt; echte iPad nog nakijken |

Na fase 3 is er al een spel dat ze echt kan spelen. Daarna kunnen we in kleine stappen uitbreiden en bijsturen op wat zij leuk vindt.

---

## 7. Nodig van jou

- **Mac Mini:** Node 22 (via Homebrew) of Docker, en Tailscale aan.
- **iPad:** de Tailscale-app, ingelogd op hetzelfde tailnet. Welk model en welke iPadOS-versie het is, helpt bij het testen.
- **Keuzes:**
  - welke assetroute (A/B/C),
  - welke tafels ze nu op school doet,
  - eventueel: naam van de opvang, naam van de munt en haar favoriete dieren (leuk om haar zelf te laten kiezen).
