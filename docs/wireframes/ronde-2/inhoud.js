// Shared facts for both versions. Source: docs/business-info.md (Setmore) and docs/policy.md.
// [[text]] marks copy that the owner still has to check; {{text}} marks something she still has to supply.

const BOOK = 'https://lashymeow.setmore.com/';
const WA = 'https://wa.me/31633016763';
const IG = 'https://www.instagram.com/lashymeow/';
const TT = 'https://www.tiktok.com/@lashym3ow';

// Opens the Setmore calendar with this service preselected (tested 20-12-2026, undocumented format).
const slot = id => `https://lashymeow.setmore.com/book?step=time-slot&products=${id}&type=service&staff=b77843e3-bcdb-4662-857b-d654c7c3c63d&staffSelected=true`;
const CONSULT = '96e30266-0de5-4f14-9a92-d8687bd48ca4';
const dur = d => d.replace(/^(\d)u(\d+)?$/, (m, h, min) => ({ '15': `${h} uur en een kwartier`, '30': `${h},5 uur`, '45': `${h} uur en drie kwartier`, '40': `${h} uur en 40 minuten` }[min] || `${h} uur`));

// photo: from her own Setmore service list (stijlen.jpg); anime has no photo there, so that one is a guess from Instagram.
// d: based on her own Setmore description where there is one. ids: Setmore service ids.
const STYLES = [
  { id: 'one', name: 'One by one', photo: ['stijlen', '0 78 314 190'],
    set: ['2u15', 45], w2: ['1u45', 25], w3: ['2u', 30],
    d: 'Op elke eigen wimper komt één extension.',
    ids: { set: 'c2b39fe6-7159-4a3c-bf19-3e73713fcc9a', w2: '9ab7ac30-59c5-4f7a-bd58-ca76d820db84', w3: '06586766-af2e-4780-955a-355346f3672d' } },
  { id: 'wet', name: 'Wet set', photo: ['stijlen', '629 88 314 190'],
    set: ['2u15', 50], w2: ['1u45', 30], w3: ['2u', 35],
    d: 'Net wat opvallender dan one by one, zonder dat het te vol wordt.',
    ids: { set: '09894b49-1dfe-465f-a395-973a3855d0b7', w2: 'b534fee7-b7d5-4ce6-9a15-29734034a3f3', w3: '607a6a3b-1e88-4bf8-9617-02d07449c79c' } },
  { id: 'light', name: 'Light volume', photo: ['stijlen', '944 78 314 190'],
    set: ['2u15', 50], w2: ['1u45', 30], w3: ['2u', 35],
    d: 'Wel volume, maar natuurlijk en niet te zwaar. [[Mijn favoriet.]]',
    ids: { set: '8305524b-8afd-4972-9480-6c511622d9f4', w2: 'ff3208e5-c8cb-491f-bf83-dc174e6969c1', w3: '5cf6c89e-b4b0-4526-b1c1-0d89cd112e26' } },
  { id: 'volume', name: 'Volume', photo: ['stijlen', '0 345 314 190'],
    set: ['2u30', 60], w2: ['2u', 35], w3: ['2u30', 40],
    d: '[[Donker en dicht over de hele wimperlijn.]]',
    ids: { set: 'a36ac2ec-c4ca-4095-a7b8-b33b1cce4caf', w2: '7c1a72f4-743a-459d-bdf5-6d3c65309252', w3: 'acb194f6-e943-4777-aef3-5d2a43bea67a' } },
  { id: 'mega', name: 'Mega classics', photo: ['stijlen', '315 78 314 190'],
    set: ['2u30', 45], w2: ['2u', 25], w3: ['2u', 30],
    d: 'Op elke eigen wimper komen twee extensions.',
    ids: { set: '4edaa84b-3540-4fc0-a489-002854d03993', w2: 'f6096357-cdb4-488d-b12c-cc21ac1784ac', w3: '51aefdef-3e7e-4312-9d35-51bb354d6a38' } },
  { id: 'anime', name: 'Anime lashes', photo: ['werk', '481 322 240 163'],
    set: ['2u30', 45], w1: ['1u40', 20], w2: ['2u', 25], w3: ['2u30', 30],
    d: 'Gezet met kant-en-klare anime spikes.',
    ids: { set: '1b4dfd2b-f118-4d7b-977b-ee874e3b2ee5', w1: '0c3fdc46-b465-48db-b798-4ac142627140', w2: 'ce22b08a-e479-48f2-8baa-9e842a5adeab', w3: '3b4a0db2-c021-4383-97b6-6bdf27e63047' } },
  { id: 'custom', name: 'Custom lash set', photo: ['stijlen', '315 395 314 190'],
    set: ['2u15', 60], w2: ['2u', 35], w3: ['2u', 40],
    d: 'Ik werk met verschillende krullen en maak een set die alleen bij jou past.',
    ids: { set: '9b354b96-fa4e-4196-8764-97a1da7cdb65', w2: '5f4fd440-6dec-4ec1-baf7-e00bb2e786bc', w3: '85d79cd8-533a-47c4-b999-612f16fecf2b' } },
  { id: 'butterfly', name: 'Butterfly set', photo: ['stijlen', '629 378 314 190'],
    set: ['2u15', 60], w2: ['1u45', 35], w3: ['2u', 40],
    d: '[[Korte en lange stukken om en om.]]',
    ids: { set: 'bfb938cd-86aa-48fc-bba2-90ba24d1e730', w2: '1ae6c66a-e487-4911-b48c-d18b9e9887be', w3: 'e7672aa0-41ca-4a76-8234-1576d4d7f55a' } },
];
// The order follows her own Setmore texts (wet set is "more than one by one", light volume is "volume, not too heavy")
const SCALE = [['one', 'Natuurlijk'], ['wet', 'Net wat meer'], ['light', 'Vol, niet zwaar'], ['volume', 'Heel vol']];
const OTHER = ['mega', 'anime', 'custom', 'butterfly'];

// What holds people back. Answers use only the policy; the rest is hers to supply.
const DOUBTS = {
  kwijt: ['Ben ik die €20 kwijt als ik niet kan?', 'Verzetten kan kosteloos tot 24 uur van tevoren. Doe je het later, dan vervalt de €20. {{Krijg je hem terug als je op tijd annuleert?}}'],
  adres: ['Waarom krijg ik het adres pas later?', 'Ik werk vanuit mijn eigen huis, dus het adres staat niet online. Ik stuur het je zelf, binnen 24 uur nadat je hebt geboekt.'],
  alleen: ['Waarom mag er niemand mee?', '{{De reden, in jouw woorden. Een regel met een reden voelt minder streng.}}'],
  laat: ['Wat als ik te laat ben?', 'App me even. Vanaf 10 minuten komt er €10 bij, bij 15 minuten gaat de afspraak niet door.'],
  zitten: ['Blijven ze goed zitten?', 'Na 2 of 3 weken vul ik ze bij. Is er in de eerste 3 dagen iets niet goed, app me dan. Dan zoeken we samen een oplossing. {{Foto uit je highlight Retention: dezelfde set na een paar weken}}'],
  eigen: ['Doet het pijn, en is het slecht voor mijn eigen wimpers?', '{{Jouw antwoord. Dit is voor een eerste keer vaak een grote vraag.}}'],
  gevoelig: ['Ik heb gevoelige ogen', 'Dan kun je eerst een patch test doen: 20 minuten, €15. Zo weet je of je op de producten reageert.'],
};
const REVIEWS = {
  ashley: '“Fijne sfeer en er wordt echt de tijd genomen.”<cite>Ashley, op Setmore</cite>',
  lisa: '{{Review van Lisa (Engels, Setmore): over hoe er naar haar wensen werd geluisterd. Ook goed voor de Engelse site.}}',
};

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

// Same for both versions
const OPEN = [
  'Welke vragen krijg je het vaakst in je DM? Dat bepaalt welke versie het wordt.',
  'Waar haken mensen af, denk je: bij de keuze, de prijs, de €20 of het adres?',
  'Krijgt iemand die op tijd annuleert de €20 terug? De policy zegt "kosteloos annuleren" en ook "niet restitueerbaar".',
  'Consult: ga je dan dezelfde afspraak meteen een set zetten? En geldt de €20 ook?',
  'Mogen mensen je een foto appen om te vragen welke set het is, of wordt dat te druk?',
  'Klopt de volgorde natuurlijk, net wat meer, vol, heel vol? En waar hoort Mega classics?',
  'Waarom mag er niemand mee?',
  'Wat zeg je als iemand vraagt of het pijn doet of slecht is voor de eigen wimpers?',
  'Over mij: je naam, hoe lang je dit doet, hoe het bij jou thuis is.',
  'Mogen Ashley en Lisa met hun review en voornaam op de site? Vraag het ze even.',
  'Heb je een KvK-nummer? Dat moet in de footer als je bent ingeschreven.',
  'Vul je ook sets van andere stylisten bij?',
  'Bottom lashes (€5) staan op je prijslijst maar niet op Setmore. Bied je die nog aan?',
];
