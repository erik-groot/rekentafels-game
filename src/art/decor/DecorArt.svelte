<svelte:options namespace="svg" />

<script lang="ts">
  // Tekening van een voorwerp, in een vak van 0 0 w h (zie DECOR in catalog.ts).
  import type { DecorId } from '../../lib/catalog';
  import Bank from './Bank.svelte';
  import Lamp from './Lamp.svelte';
  import Kussen from './Kussen.svelte';
  import Zitzak from './Zitzak.svelte';
  import Boekenkast from './Boekenkast.svelte';
  import Schoolbank from './Schoolbank.svelte';
  import Onderzoekstafel from './Onderzoekstafel.svelte';
  import Badkuip from './Badkuip.svelte';
  import Ladekast from './Ladekast.svelte';
  import Tafel from './Tafel.svelte';
  import Schommelstoel from './Schommelstoel.svelte';
  import Tv from './Tv.svelte';
  import Piano from './Piano.svelte';
  import Hangmat from './Hangmat.svelte';
  import Kleed from './Kleed.svelte';
  import Hartkleed from './Hartkleed.svelte';
  import Mand from './Mand.svelte';
  import Krabpaal from './Krabpaal.svelte';
  import Aquarium from './Aquarium.svelte';
  import Etensbakjes from './Etensbakjes.svelte';
  import Kattenhuis from './Kattenhuis.svelte';
  import Vogelkooi from './Vogelkooi.svelte';
  import Bal from './Bal.svelte';
  import Speelkist from './Speelkist.svelte';
  import Knuffel from './Knuffel.svelte';
  import Wereldbol from './Wereldbol.svelte';
  import Trampoline from './Trampoline.svelte';
  import Ballenbak from './Ballenbak.svelte';
  import Blokken from './Blokken.svelte';
  import Trein from './Trein.svelte';
  import Ezel from './Ezel.svelte';
  import Hobbelpaard from './Hobbelpaard.svelte';
  import Tent from './Tent.svelte';
  import Poppenhuis from './Poppenhuis.svelte';
  import Plant from './Plant.svelte';
  import Cactus from './Cactus.svelte';
  import Vaas from './Vaas.svelte';
  import Cadeautjes from './Cadeautjes.svelte';
  import Kerstboom from './Kerstboom.svelte';
  import Taart from './Taart.svelte';
  import Snoepautomaat from './Snoepautomaat.svelte';
  import Broodkast from './Broodkast.svelte';
  import Koelkast from './Koelkast.svelte';
  import Fornuis from './Fornuis.svelte';
  import IJskar from './IJskar.svelte';
  import Klok from './Klok.svelte';
  import Poster from './Poster.svelte';
  import Schilderij from './Schilderij.svelte';
  import Slinger from './Slinger.svelte';
  import Vlinders from './Vlinders.svelte';
  import Fotos from './Fotos.svelte';
  import Krans from './Krans.svelte';
  import Lichtjes from './Lichtjes.svelte';
  import Regenboog from './Regenboog.svelte';
  import Maan from './Maan.svelte';
  import Kaart from './Kaart.svelte';
  import Koekoeksklok from './Koekoeksklok.svelte';
  import Plank from './Plank.svelte';
  import Wandlamp from './Wandlamp.svelte';
  import Hangplant from './Hangplant.svelte';
  import Prikbord from './Prikbord.svelte';
  import Kapstok from './Kapstok.svelte';
  import Pleisterkast from './Pleisterkast.svelte';
  import Spiegel from './Spiegel.svelte';
  import Kattenplank from './Kattenplank.svelte';
  import Zandbak from './Zandbak.svelte';
  import Sneeuwpop from './Sneeuwpop.svelte';
  import Badje from './Badje.svelte';
  import Schommel from './Schommel.svelte';
  import Glijbaan from './Glijbaan.svelte';
  import Klimrek from './Klimrek.svelte';
  import Paddenstoelen from './Paddenstoelen.svelte';
  import Pompoenen from './Pompoenen.svelte';
  import Struik from './Struik.svelte';
  import Bloemen from './Bloemen.svelte';
  import Eucalyptus from './Eucalyptus.svelte';
  import Boom from './Boom.svelte';
  import Rozenboog from './Rozenboog.svelte';
  import Voerbak from './Voerbak.svelte';
  import Hooi from './Hooi.svelte';
  import Vogelbad from './Vogelbad.svelte';
  import Trog from './Trog.svelte';
  import Boomstam from './Boomstam.svelte';
  import Vogelhuisje from './Vogelhuisje.svelte';
  import Hondenhok from './Hondenhok.svelte';
  import Hok from './Hok.svelte';
  import Stapstenen from './Stapstenen.svelte';
  import Brievenbus from './Brievenbus.svelte';
  import Kabouter from './Kabouter.svelte';
  import Hek from './Hek.svelte';
  import Kampvuur from './Kampvuur.svelte';
  import Lantaarn from './Lantaarn.svelte';
  import Kruiwagen from './Kruiwagen.svelte';
  import Bankje from './Bankje.svelte';
  import Parasol from './Parasol.svelte';
  import Windmolen from './Windmolen.svelte';
  import Vijvertje from './Vijvertje.svelte';
  import Picknick from './Picknick.svelte';
  import Fontein from './Fontein.svelte';
  import Wolkenbed from './Wolkenbed.svelte';
  import Telescoop from './Telescoop.svelte';
  import Troon from './Troon.svelte';
  import IJslamp from './IJslamp.svelte';
  import Hartjesmand from './Hartjesmand.svelte';
  import Bekerkast from './Bekerkast.svelte';
  import Moestuin from './Moestuin.svelte';
  import Sterrenslinger from './Sterrenslinger.svelte';

  let { id }: { id: DecorId } = $props();
  const map: Record<DecorId, typeof Bal> = {
    bank: Bank,
    lamp: Lamp,
    kussen: Kussen,
    zitzak: Zitzak,
    boekenkast: Boekenkast,
    schoolbank: Schoolbank,
    onderzoekstafel: Onderzoekstafel,
    badkuip: Badkuip,
    ladekast: Ladekast,
    tafel: Tafel,
    schommelstoel: Schommelstoel,
    tv: Tv,
    piano: Piano,
    hangmat: Hangmat,
    kleed: Kleed,
    hartkleed: Hartkleed,
    mand: Mand,
    krabpaal: Krabpaal,
    aquarium: Aquarium,
    etensbakjes: Etensbakjes,
    kattenhuis: Kattenhuis,
    vogelkooi: Vogelkooi,
    bal: Bal,
    speelkist: Speelkist,
    knuffel: Knuffel,
    wereldbol: Wereldbol,
    trampoline: Trampoline,
    ballenbak: Ballenbak,
    blokken: Blokken,
    trein: Trein,
    ezel: Ezel,
    hobbelpaard: Hobbelpaard,
    tent: Tent,
    poppenhuis: Poppenhuis,
    plant: Plant,
    cactus: Cactus,
    vaas: Vaas,
    cadeautjes: Cadeautjes,
    kerstboom: Kerstboom,
    taart: Taart,
    snoepautomaat: Snoepautomaat,
    broodkast: Broodkast,
    koelkast: Koelkast,
    fornuis: Fornuis,
    ijskar: IJskar,
    klok: Klok,
    poster: Poster,
    schilderij: Schilderij,
    slinger: Slinger,
    vlinders: Vlinders,
    fotos: Fotos,
    krans: Krans,
    lichtjes: Lichtjes,
    regenboog: Regenboog,
    maan: Maan,
    kaart: Kaart,
    koekoeksklok: Koekoeksklok,
    plank: Plank,
    wandlamp: Wandlamp,
    hangplant: Hangplant,
    prikbord: Prikbord,
    kapstok: Kapstok,
    pleisterkast: Pleisterkast,
    spiegel: Spiegel,
    kattenplank: Kattenplank,
    zandbak: Zandbak,
    sneeuwpop: Sneeuwpop,
    badje: Badje,
    schommel: Schommel,
    glijbaan: Glijbaan,
    klimrek: Klimrek,
    paddenstoelen: Paddenstoelen,
    pompoenen: Pompoenen,
    struik: Struik,
    bloemen: Bloemen,
    eucalyptus: Eucalyptus,
    boom: Boom,
    rozenboog: Rozenboog,
    voerbak: Voerbak,
    hooi: Hooi,
    vogelbad: Vogelbad,
    trog: Trog,
    boomstam: Boomstam,
    vogelhuisje: Vogelhuisje,
    hondenhok: Hondenhok,
    hok: Hok,
    stapstenen: Stapstenen,
    brievenbus: Brievenbus,
    kabouter: Kabouter,
    hek: Hek,
    kampvuur: Kampvuur,
    lantaarn: Lantaarn,
    kruiwagen: Kruiwagen,
    bankje: Bankje,
    parasol: Parasol,
    windmolen: Windmolen,
    vijvertje: Vijvertje,
    picknick: Picknick,
    fontein: Fontein,
    wolkenbed: Wolkenbed,
    telescoop: Telescoop,
    troon: Troon,
    ijslamp: IJslamp,
    hartjesmand: Hartjesmand,
    bekerkast: Bekerkast,
    moestuin: Moestuin,
    sterrenslinger: Sterrenslinger,
  };
  const Comp = $derived(map[id]);
</script>

<Comp />
