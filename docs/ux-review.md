# UX-review: acht bezoekers door de site (31-12-2026)

Zes subagents hebben de site doorlopen als acht verzonnen bezoekers, op een kopie van 31-12-2026 17:18 (met de nieuwe extra's in het boekscherm).
**Punt 1 tot en met 7 zijn opgelost op 31-12-2026**, zie hieronder. De rest zijn voorstellen, nog niet besloten of gebouwd. Vastgelegde keuzes blijven staan in [decisions.md](decisions.md).

**Hoe betrouwbaar is dit?** Wat de site doet is echt getikt en gezien, meestal in Chromium op 390px, met steekproeven op 320px en in WebKit. Wat iemand daarbij voelt of waar ze afhaakt is een vermoeden.
✔ = ook door Claude zelf nagespeeld of in de code of tekst nagekeken.

## Uitkomst per bezoeker
| Wie | Doel | Lukt het? | Waar het het meest schuurt |
|---|---|---|---|
| **Sanne**, vaste klant | Snel bijvullen | Ja, 12 tikken | Kan ongemerkt de verkeerde week boeken |
| **Fleur**, heeft een deadline | Volume vóór een bruiloft | Met moeite | Past er niets, dan loopt de agenda dood |
| **Noor**, weet niet welke set | Kiezen en boeken | Met moeite | Foto's en tekst helpen niet kiezen; het consult is onduidelijk |
| **Iris**, twijfelt nog | Gerustgesteld worden | Met moeite | Antwoorden zitten achter de regels, vier vragen hebben geen antwoord |
| **Vera**, via Google op een laptop | Vergelijken | Ja, zwakke indruk | Een telefoonkolom op een breed scherm |
| **Maya**, spreekt Engels | Vragen stellen en boeken | Met moeite | Kattenallergie: "app me" is geen link |
| **Lotte**, alles gaat mis | Toch goed geboekt | Ja | Ná het betalen heeft ze niets in handen |
| **Karin en Amira**, kleine telefoon of alleen toetsenbord | Boeken | Ja | Tijden verschijnen onder de rand van het scherm |

## Eerst doen: hier gaat het echt mis
**Opgelost op 31-12-2026**, in NL en EN. De tabel beschrijft hoe het was. Nog open:
- **Punt 2** is op 01-01-2027 helemaal opgelost: de klant vult de datum van haar vorige afspraak in, en de site rekent de week uit.
- **Punt 6:** "Terug" op de pagina klopt. De terugknop van de telefoon zelf opent na een mislukte betaling nog wel de oude betaalpagina.
- **Punt 11 en 12** zijn op 01-01-2027 ook opgelost: eerst nieuwe set, bijvullen of consult, dan de set, dan pas de tijd.
- **Punt 1:** een buitenlands nummer dat met 0 begint en toevallig 10 cijfers heeft, lijkt Nederlands en gaat door. Daarom toont de bevestiging het nummer.

| # | Wat | Wie | Voorstel |
|---|---|---|---|
| 1 ✔ | **Een fout telefoonnummer gaat door.** `06 1234567` (een cijfer te weinig) komt gewoon tot betalen. Het adres gaat alleen naar dat nummer, en de bevestiging toont het niet. Ook een buitenlands nummer zonder landcode wordt goedgekeurd | Sanne, Maya, Lotte | 06-nummers op 10 cijfers controleren: "Dit nummer mist een cijfer. Een 06-nummer heeft er 10." Begint het niet met 0 of +: "Zet je landcode ervoor, zoals +44." Op de bevestiging: "via WhatsApp naar 06 12345678. Klopt dat niet? Stuur me een bericht." |
| 2 ✔ | **Week 2 of week 3 bij bijvullen wordt niet uitgelegd en niet gecontroleerd.** "Week 2" is te boeken voor over 8 weken. Verkeerde prijs en te weinig tijd in de agenda | Sanne | Klein: "Tel tot de dag van je nieuwe afspraak, niet tot vandaag." Beter: vraag "Wanneer was je laatste afspraak?" en toon per dag de juiste week en prijs. **Eerst Emily:** waar ligt de grens? |
| 3 ✔ | **Het consult klinkt gratis en vrijblijvend, maar is een volledige afspraak.** Boekscherm: "gratis, 2,5 uur", daarna €20. Dat de set meteen gezet wordt staat daar en op de home niet, wel op Prijzen en Info | Noor, Iris | Home: "We kiezen samen en ik zet je set meteen. Je betaalt alleen de set, vanaf €45." Boekscherm: "vanaf €45" in plaats van "gratis", met dezelfde zin en de €20 op het eerste scherm. De home blijft zo zonder aanbetaling |
| 4 ✔ | **"Annuleren zonder extra kosten" terwijl ze €20 kwijt is.** Op de bevestiging en in de korte regel op Info | Iris, Lotte, Karin | "Verzetten kan gratis tot 24 uur van tevoren. Annuleer je, dan krijg je de €20 niet terug." |
| 5 ✔ | **Tik op een dag en er lijkt niets te gebeuren.** Met een gekozen set staan de tijden onder de rand op 375×667. De extra's boven de kalender duwen ze verder omlaag | Karin | Na de tik de tijden in beeld schuiven |
| 6 ✔ | **"Terug" na een mislukte iDEAL-betaling** opent de oude betaalpagina, met "Payment failed". Gezien met de testpagina van Stripe | Sanne | Terug opent dan altijd het scherm met haar gegevens |
| 7 ✔ | **Allergisch voor katten? "App me even voor je boekt" is geen link** | Maya | WhatsApp-link met tekst klaar: "Hoi Emily, ik ben allergisch voor katten. Kan ik toch komen?" |

## Daarna: meer mensen overtuigen
| # | Wat | Voorstel |
|---|---|---|
| 8 | **Twijfels blijven liggen.** Niet beantwoord: hoe lang blijft het zitten, wat kost het per maand, hoe gaat een afspraak, werk je schoon. Pijn en schade staan onderaan Info, na twaalf regels. "Het doet geen pijn" is op 31-12 van de home gehaald | Op de home een blok "Twijfel je nog?" met vijf vragen: pijn, eigen wimpers, houdbaarheid, kosten per maand, niet mooi. Op Info "Vaak gevraagd" bovenaan. Emily levert de feiten |
| 9 | **De foto's spreken "van natuurlijk naar vol" tegen.** One by one is dichterbij genomen en oogt voller dan Mega classics; Volume is een dicht oog met gereedschap in beeld | Nu: uitsneden gelijk maken. Later: per set een foto van een open oog, zelfde afstand en licht |
| 10 | **Teksten bij de sets beschrijven de techniek**, niet het effect | Zin met het resultaat voorop, bijvoorbeeld bij Light volume: "Vol, maar zacht en niet nep." Ook tonen in het boekscherm bij "Wat wil je laten doen?" |
| 11 ✔ | **De behandelingenlijst is lang:** 25 regels. Het consult staat onder alle sets, bijvullen week 3 meer dan 2000px omlaag | Bovenaan twee knoppen, "Nieuwe set" en "Bijvullen", en het consult boven de sets |
| 12 ✔ | **De algemene boekknop verbergt tijden** zonder dat te zeggen, omdat elke behandeling erin moet passen. Nagerekend over 8 weken: 52 tijden, tegen 61 voor Volume en 91 voor Wet set bijvullen | Onder de tijden: "Weet je al wat je wilt? Kies eerst je behandeling, dan zie je er vaak meer." Met link. Het besluit van 29-12 blijft staan |
| 13 | **Past er niets, dan houdt het op.** WhatsApp verschijnt alleen als er 8 weken niets vrij is | Altijd onder de tijden: "Zit jouw dag er niet bij? Stuur me een bericht." Beantwoordt ook "app je als er iets vrijkomt?" |
| 14 ✔ | **Het eerste scherm zegt niet wat het is en wat het kost** | "Wimperextensions vanaf €45, 10 minuten lopen vanaf Tilburg Centraal." |
| 15 | **Vaste klanten moeten het menu in** voor bijvullen; het blok "Bijvullen binnen 3 weken" op de home is geen link | Dat blok een link maken, en een kleine link "Al klant? Bijvullen" bovenaan |

## Na de boeking
| # | Wat | Voorstel |
|---|---|---|
| 16 | **Niets in handen.** De bevestiging is later terug te openen, maar dat staat er niet, en er is geen agendaknop. Belangrijk zolang niet zeker is dat er een bevestigingsmail komt | Knop "Zet in je agenda" en "Bewaar deze pagina, hier vind je je afspraak terug." |
| 17 | **Na 24 uur geen adres:** nergens staat wat je dan doet | "Na 24 uur nog geen adres? Stuur me een WhatsApp." |
| 18 | **Te laat, verzetten en garantie zeggen "stuur een bericht", zonder knop** | In elk van die blokken een WhatsApp-knop met tekst klaar |

## Kleiner
- **Patch test** wordt aangeraden bij gevoelige ogen, maar is niet te boeken: link naar WhatsApp.
- **Geweigerde kaart ✔:** het betaalvak springt terug naar iDEAL. Laatst gekozen betaalwijze open houden.
- **Totaalprijs** ontbreekt op het scherm waar ze akkoord geeft: "€20 nu, €35 na de behandeling."
- **Tabblad dicht tijdens het betalen:** haar eigen tijd lijkt dan 15 minuten bezet. **Geen verbinding** bij betalen: ze ziet de foutpagina van de browser.
- **Bruin en gekleurd** staan als extra op Prijzen, maar niet in het boekscherm: noem ze bij de opmerking.
- **Vrije en bezette dagen** lijken op elkaar in fel licht: vrije dagen een donkere rand.
- **Kleine telefoon (320×568):** "Prijs en uitleg" zit achter de boekknop. Bij 200% tekst lopen namen door prijzen.
- **Engels:** "Whispy light volume in bruin" staat er in het Nederlands. "Payment request" zegt een buitenlander weinig.
- **Laptop:** één kolom van 430px. Al een open punt in de roadmap.
- **Prijzen** noemt "wimperextensions" en "Tilburg" alleen in de voettekst, terwijl mensen er via Google direct op landen.

## Laten zoals het is
- Eén tik van set of bijvulprijs naar de juiste agenda, en het sommetje "prijs, nu, na de behandeling" vóór het betalen.
- Fouten rond betalen: ze leest steeds of er betaald is en of haar tijd nog vaststaat. Dubbel tikken gaf één boeking.
- De taalwissel midden in het boeken bewaart alles behalve het vinkje. Het Engels leest natuurlijk.
- Snel, ook op een nagebootste trage telefoon (home in 0,9 tot 1,5 seconde, lokaal gemeten), en er verspringt niets.
- De eerlijke toon en de katten.

## Vragen voor Emily
1. Tot welke dag is het week 2, en vanaf wanneer week 3?
2. Komt een consult altijd uit op de prijs van een gewone set (€45 tot €60)?
3. Gaat de €20 mee als iemand op tijd verzet?
4. Hoe lang blijft een set gemiddeld zitten, en hoe verloopt een afspraak?
5. Hoe werkt ze schoon: wat mag daarover op de site?
6. Kan ze per set een foto maken van een open oog, met dezelfde afstand en hetzelfde licht?

## Niet getest
Echte iPhone en Android, de browser van Instagram, een echte bank, Apple Pay en een echte schermlezer. De agenda is nagemaakt.

## Volgende stap: vijf echte mensen
Dit rapport vindt wat vastloopt, niet wat iemand voelt. Laat vijf vrouwen uit de doelgroep op hun eigen telefoon, vanuit Instagram, één opdracht doen. Kijk mee en help niet.
1. Eerste scherm vijf seconden laten zien: "Wat kun je hier, en waar is het?"
2. De setfoto's zonder naam op volgorde van natuurlijk naar vol laten leggen (toetst punt 9).
3. "Je wilt wimpers voor een feestje, budget €50. Regel het." Stop bij het betalen.
4. "Wat betaal je nu, wat later, en wat gebeurt er als je afzegt?" (toetst punt 3 en 4)
5. Minstens één vaste klant van Emily: "Boek je volgende bijvulling." (toetst punt 2)
