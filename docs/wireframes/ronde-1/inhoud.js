// Shared facts for all three concepts. Source: docs/business-info.md (Setmore) and docs/policy.md.
// [[text]] marks copy that the owner still has to check; {{text}} marks something she still has to supply.

const BOOK = 'https://lashymeow.setmore.com/';
const WA = 'https://wa.me/31633016763';
const IG = 'https://www.instagram.com/lashymeow/';
const TT = 'https://www.tiktok.com/@lashym3ow';

// view = crop in werk.webp. Which photo belongs to which style is a guess.
// refills: [label, duration, price]
// t1 = nuchter, t2 = warm, t3 = speels
const STYLES = [
  { id: 'light', name: 'Light volume', fav: true, view: '1210 8 238 146', tall: '1210 2 238 316',
    set: ['2u15', 50], w2: ['1u45', 30], w3: ['2u', 35],
    t1: '[[Lichte waaiertjes. Voller dan one by one, minder zwaar dan volume.]]',
    t2: '[[Twijfel je? Begin dan hier. Voller dan one by one, maar nog steeds zacht om te zien.]]',
    t3: '[[De favoriet. Zacht, maar je ziet het wel.]]' },
  { id: 'one', name: 'One by one', view: '2 8 234 146', tall: '2 2 234 316',
    set: ['2u15', 45], w2: ['1u45', 25], w3: ['2u', 30],
    t1: 'Eén extension per eigen wimper.',
    t2: 'Op elke eigen wimper zet ik één extension. [[Fijn als je het graag natuurlijk houdt.]]',
    t3: 'Eén wimper, één extension. Meer is het niet.' },
  { id: 'mega', name: 'Mega classics', view: '238 322 240 163', tall: '238 322 240 320',
    set: ['2u30', 45], w2: ['2u', 25], w3: ['2u', 30],
    t1: 'Twee extensions per eigen wimper.',
    t2: 'Zoals one by one, maar dan met twee extensions per wimper. [[Dus net wat voller, voor dezelfde prijs.]]',
    t3: 'One by one, keer twee.' },
  { id: 'anime', name: 'Anime lashes', view: '481 322 240 163', tall: '481 322 240 320',
    set: ['2u30', 45], w1: ['1u40', 20], w2: ['2u', 25], w3: ['2u30', 30],
    t1: 'Kant-en-klare spikes [[met ruimte ertussen]].',
    t2: 'Ik gebruik hiervoor kant-en-klare spikes, [[met bewust wat ruimte ertussen]]. Ook bijvullen na één week kan.',
    t3: 'Spikes in de hoofdrol. [[Subtiel is anders.]]' },
  { id: 'wet', name: 'Wet set', view: '725 8 236 146', tall: '725 2 236 316',
    set: ['2u15', 50], w2: ['1u45', 30], w3: ['2u', 35],
    t1: '[[Smalle, gesloten puntjes. Lijkt op natte wimpers.]]',
    t2: '[[De wimpers lopen in smalle puntjes, alsof je net onder de douche vandaan komt.]]',
    t3: '[[Net onder de douche vandaan, maar dan de hele dag.]]' },
  { id: 'volume', name: 'Volume', view: '724 322 240 163', tall: '724 322 240 320',
    set: ['2u30', 60], w2: ['2u', 35], w3: ['2u30', 40],
    t1: '[[Vollere waaiers over de hele wimperlijn. Donker en dicht.]]',
    t2: '[[Voor als je het echt vol wilt. Donker en dicht over de hele wimperlijn.]]',
    t3: '[[Vol. Donker. Mascara kan met pensioen.]]' },
  { id: 'custom', name: 'Custom lash set', view: '966 322 240 163', tall: '966 322 240 320',
    set: ['2u15', 60], w2: ['2u', 35], w3: ['2u', 40],
    t1: '[[Set op maat. Lengte en vorm bepalen we samen.]]',
    t2: '[[We bedenken jouw set samen: hoe lang, hoe vol en welke vorm.]]',
    t3: '[[Jij zegt hoe, ik maak het.]]' },
  { id: 'butterfly', name: 'Butterfly set', view: '481 645 240 150', tall: '481 645 240 320',
    set: ['2u15', 60], w2: ['1u45', 35], w3: ['2u', 40],
    t1: '[[Korte en lange stukken wisselen elkaar af.]]',
    t2: '[[Korte en lange stukken om en om, waardoor je oog speels en open lijkt.]]',
    t3: '[[Lang, kort, lang, kort. Knipperen mag.]]' },
];

const EXTRAS = [
  ['Consult', 'prijs van je set bepalen we ter plekke', 0],
  ['Wispy / spikes', 'accenten in je set', 5],
  ['Bruine wimpers', 'bij light volume, wet set en one by one', 5],
  ['Gekleurde wimpers', 'rood, groen, blauw, roze, oranje, geel, paars of wit', 5],
  ['Verwijderen + nieuwe set', '15 min extra', 5],
  ['Alleen verwijderen', '30 min', 15],
  ['Patch test', 'allergietest, 20 min', 15],
];

const HOURS = [
  ['Maandag', '19:30–22:00'], ['Dinsdag', '10:00–22:00'], ['Woensdag', '19:30–22:00'],
  ['Donderdag', 'gesloten'], ['Vrijdag', '19:30–22:00'], ['Zaterdag', 'gesloten'], ['Zondag', 'gesloten'],
];

// Full policy. k = short title, s = one-line summary, q = as a question, p = full rules
const POLICY = {
  boeken: { k: 'Hoe je boekt', s: 'Online, via Setmore', q: 'Hoe boek ik een afspraak?', p: [
    'Tik op Boek nu en kies de behandeling die je wilt.',
    'Weet je nog niet welke set je wilt? Kies dan Consultation onder Extra. Tijdens de afspraak bespreken we je wensen en bepalen we de prijs van de set.'] },
  aanbetaling: { k: 'Aanbetaling', s: '€20 online, gaat van de prijs af', q: 'Waarom betaal ik €20 aan?', p: [
    'Bij het boeken betaal je direct online €20 aan. Pas daarna is je afspraak bevestigd.',
    'De aanbetaling gaat van het totaalbedrag af. Je krijgt hem niet terug.'] },
  betalen: { k: 'Betalen', s: 'Na afloop, liefst contant', q: 'Hoe betaal ik de rest?', p: [
    'Het restbedrag betaal je direct na de behandeling, het liefst contant.',
    'Tikkie kan ook, met €5 toeslag.'] },
  voorbereiding: { k: 'Voor je komt', s: 'Zonder oogmake-up, en alleen', q: 'Hoe bereid ik me voor?', p: [
    'Kom zonder oogmake-up, mascara of clusterlijm. Anders kunnen er extra reinigingskosten bij komen of kan de afspraak niet doorgaan.',
    'Je mag niemand meenemen naar je afspraak.',
    'Draag liever geen contactlenzen tijdens de behandeling.'] },
  telaat: { k: 'Te laat', s: '10 min: €10 extra. 15 min: geannuleerd', q: 'Wat als ik te laat ben?', p: [
    'Laat het altijd weten als je later komt.',
    'Ben je 10 minuten te laat, dan komt er €10 bij. Bij 15 minuten wordt de afspraak geannuleerd.'] },
  locatie: { k: 'Locatie en parkeren', s: 'Tilburg, 10 min lopen vanaf CS', q: 'Waar moet ik zijn?', p: [
    'Ik werk vanuit huis in Tilburg, ongeveer 10 minuten lopen vanaf Centraal Station.',
    'Na je boeking neem ik binnen 24 uur contact met je op en stuur ik je het exacte adres.',
    'Parkeren in de straat is betaald.'] },
  annuleren: { k: 'Verzetten of annuleren', s: 'Kosteloos tot 24 uur van tevoren', q: 'Kan ik verzetten of annuleren?', p: [
    'Tot 24 uur van tevoren kun je kosteloos verzetten of annuleren.',
    'Verzet je binnen 24 uur, dan vervalt je aanbetaling en is er een nieuwe aanbetaling nodig.'] },
  noshow: { k: 'Niet komen opdagen', s: 'Het volledige bedrag', q: 'Wat als ik niet kom opdagen?', p: [
    'Dan betaal je eerst het volledige bedrag van de gemiste behandeling. Daarna kun je weer een nieuwe afspraak maken.'] },
  bijvullen: { k: 'Bijvullen', s: 'Tot 3 weken na je vorige afspraak', q: 'Tot wanneer kan ik bijvullen?', p: [
    'Tot maximaal 3 weken na je vorige afspraak. Is het langer geleden, dan reken ik een nieuwe set.',
    'Zitten er resten clusterlijm of mascara in je extensions, dan lukt bijvullen soms niet en is een nieuwe set nodig.'] },
  garantie: { k: 'Garantie', s: '3 dagen', q: 'Wat als er iets niet goed zit?', p: [
    'Je hebt 3 dagen garantie. Stuur binnen die 3 dagen een bericht, dan zoeken we samen een oplossing.',
    'De garantie geldt als je zonder oogmake-up kwam en de aftercare goed hebt gevolgd. Schade die je zelf hebt gemaakt en allergische reacties vallen er niet onder.'] },
  aftercare: { k: 'Aftercare', s: 'Wassen, borstelen, geen olie', q: 'Hoe houd ik ze mooi?', list: [
    'Was je wimpers minstens één keer per dag', 'Borstel je wimpers', 'Slaap op je rug',
    'Gebruik geen olieproducten rond je ogen', 'Trek niet aan je wimpers', 'Gebruik geen mascara of clusterwimpers'], p: [] },
  akkoord: { k: 'Voorwaarden', s: 'Boeken is akkoord', q: 'Waar ga ik mee akkoord?', p: [
    'Door een afspraak te maken ga je akkoord met deze voorwaarden.'] },
};

// Same for every concept
const OPEN = [
  'Over mij: hoe lang doe je dit, waarom wimpers, wat wil je dat klanten over je weten?',
  'Welke vragen krijg je het vaakst in je DM?',
  'Welke reviews van Setmore mogen op de site, en met voornaam?',
  'Heb je een KvK-nummer? Dat moet in de footer als je bent ingeschreven.',
  'De aanbetaling krijg je niet terug, maar annuleren tot 24 uur van tevoren is kosteloos. Krijgt iemand die op tijd annuleert de €20 terug of niet?',
  'Moet er voor een gratis consult ook €20 worden aanbetaald?',
  'Kloppen de omschrijvingen per stijl, en welke foto hoort bij welke stijl?',
  'Vul je ook sets van andere stylisten bij?',
  'Bottom lashes (€5) staan op je prijslijst maar niet op Setmore. Bied je die nog aan?',
];
