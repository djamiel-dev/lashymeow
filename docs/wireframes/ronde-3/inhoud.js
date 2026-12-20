// Shared facts and copy. Source: docs/business-info.md (Setmore) and docs/policy.md.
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
// Emily's own order, from most natural to fullest (20-12-2026)
const ORDER = ['one', 'mega', 'wet', 'anime', 'custom', 'butterfly', 'light', 'volume'];

// What holds people back. Answers use only the policy; the rest is hers to supply.
const DOUBTS = {
  kwijt: ['Krijg ik die €20 terug?', 'Hij gaat van de prijs af, dus je betaalt niets extra. Kun je niet, verzet je afspraak dan uiterlijk 24 uur van tevoren, dan kost dat niets. Annuleer je, dan krijg je de €20 niet terug.'],
  pijn: ['Doet het pijn?', 'Nee. Ik werk rustig en haast me niet.'],
  eigen: ['Is het slecht voor mijn eigen wimpers?', 'Niet als ze goed gezet worden. Ik zet elke extension los van de wimpers ernaast, en kies een gewicht en lengte die jouw wimper aankan. Dat heb ik geleerd in cursussen met certificaat. {{Welke cursussen of certificaten wil je noemen?}}'],
  krul: ['Welke krullen en lengtes heb je?', '{{Krullen, bijvoorbeeld C, CC of D, en lengtes in mm}} Je hoeft het niet zelf te weten. Ik kijk wat je eigen wimpers aankunnen.'],
  zitten: ['Blijven ze goed zitten?', 'Na 2 of 3 weken vul ik ze bij. Is er in de eerste 3 dagen iets niet goed, app me dan. Dan zoeken we samen een oplossing. {{Foto uit je highlight Retention: dezelfde set na een paar weken}}'],
  alleen: ['Waarom mag er niemand mee?', 'Ik werk vanuit mijn eigen huis. Voor de veiligheid en de rust ontvang ik alleen jou.'],
  adres: ['Waarom krijg ik het adres pas later?', 'Om dezelfde reden staat mijn adres niet online. Ik stuur het je zelf, binnen 24 uur nadat je hebt geboekt.'],
  katten: ['Ik ben allergisch voor katten', 'Ik heb er twee. Ik kan ze in een andere kamer zetten, maar ze wonen hier wel. [[App me even voor je boekt.]]'],
  gevoelig: ['Ik heb gevoelige ogen', 'Dan kun je eerst een patch test doen: 20 minuten, €15. Zo weet je of je op de producten reageert.'],
};
const REVIEWS = {
  ashley: '“Fijne sfeer en er wordt echt de tijd genomen.”<cite>Ashley, op Setmore</cite>',
  lisa: '<span lang="en">“Listened to what I wanted, and the end result is great!!”</span><cite>Lisa, op Setmore</cite>',
};

const EXTRAS = [
  ['Nog geen stijl gekozen (consult)', 'we kiezen samen en ik zet je set meteen, ook met €20 aanbetaling', 0],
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
    'Weet je nog niet welke set je wilt? Kies dan Consultation onder Extra. Tijdens de afspraak bespreken we je wensen, bepalen we de prijs en zet ik de set meteen. Ook hiervoor betaal je €20 aan.'] },
  aanbetaling: { k: 'Aanbetaling', s: '€20 online, gaat van de prijs af', q: 'Waarom betaal ik €20 aan?', p: [
    'Bij het boeken betaal je direct online €20 aan. Pas daarna is je afspraak bevestigd.',
    'De aanbetaling gaat van het totaalbedrag af. Je krijgt hem niet terug.'] },
  betalen: { k: 'Betalen', s: 'Na afloop, liefst contant', q: 'Hoe betaal ik de rest?', p: [
    'Het restbedrag betaal je direct na de behandeling, het liefst contant.',
    'Tikkie kan ook, met €5 toeslag.'] },
  voorbereiding: { k: 'Voor je komt', s: 'Zonder oogmake-up, en alleen', q: 'Hoe bereid ik me voor?', p: [
    'Kom zonder oogmake-up, mascara of clusterlijm. Anders kunnen er extra reinigingskosten bij komen of kan de afspraak niet doorgaan.',
    'Je mag niemand meenemen naar je afspraak. Ik werk vanuit huis, dus voor de veiligheid en de rust ontvang ik alleen jou.',
    'Draag liever geen contactlenzen tijdens de behandeling.'] },
  telaat: { k: 'Te laat', s: '10 min: €10 extra. 15 min: geannuleerd', q: 'Wat als ik te laat ben?', p: [
    'Laat het altijd weten als je later komt.',
    'Ben je 10 minuten te laat, dan komt er €10 bij. Bij 15 minuten wordt de afspraak geannuleerd.'] },
  locatie: { k: 'Locatie en parkeren', s: 'Tilburg, 10 min lopen vanaf CS', q: 'Waar moet ik zijn?', p: [
    'Ik werk vanuit huis in Tilburg, ongeveer 10 minuten lopen vanaf Centraal Station.',
    'Na je boeking neem ik binnen 24 uur contact met je op en stuur ik je het exacte adres.',
    'Parkeren in de straat is betaald.'] },
  annuleren: { k: 'Verzetten of annuleren', s: 'Geen extra kosten tot 24 uur van tevoren', q: 'Kan ik verzetten of annuleren?', p: [
    'Tot 24 uur van tevoren kun je verzetten of annuleren zonder extra kosten. Annuleer je, dan krijg je de aanbetaling van €20 niet terug.',
    'Verzet je binnen 24 uur, dan vervalt je aanbetaling en is er een nieuwe aanbetaling nodig.'] },
  noshow: { k: 'Niet komen opdagen', s: 'Het volledige bedrag', q: 'Wat als ik niet kom opdagen?', p: [
    'Dan betaal je eerst het volledige bedrag van de gemiste behandeling. Daarna kun je weer een nieuwe afspraak maken.'] },
  bijvullen: { k: 'Bijvullen', s: 'Tot 3 weken na je vorige afspraak', q: 'Tot wanneer kan ik bijvullen?', p: [
    'Tot maximaal 3 weken na je vorige afspraak. Is het langer geleden, dan reken ik een nieuwe set.',
    'Ik vul alleen sets bij die ik zelf heb gezet.',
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

// Still open after Emily's answers of 20-12-2026
const OPEN = [
  'Welke krullen en lengtes heb je?',
  'Welke stijlen vragen mensen die jij niet aanbiedt? Dan zetten we die erbij als "doe ik niet".',
  'Er komt een plek vrij: zet je dat in je story, of wil je mensen zelf appen?',
  'Welke cursussen of certificaten mogen we noemen?',
  'Je doet dit 2 jaar. Sinds welke maand? Dan klopt de tekst over een jaar ook nog.',
  'Iemand heeft een set van een ander: mag die "verwijderen + nieuwe set" boeken?',
  'Wil je een foto van een paar weken later laten zien, uit je highlight Retention?',
  'KvK-nummer, zodra je het hebt.',
];
