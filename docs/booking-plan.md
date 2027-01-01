# Bouwplan: eigen boekscherm met iDEAL (29-12-2026)

**Besloten:** Setmore blijft de agenda. Wij bouwen het hele boekscherm zelf, met een Stripe-element voor de aanbetaling van €20.
Ons eigen stukje server verbindt de twee. Reden: Setmore noemt geen iDEAL bij zijn betaalmethodes.
Het eigen boekscherm staat al op `main` en dus op het testadres, met de testbalk in beeld. De vorige boekpagina (Setmore in een iframe) staat in de geschiedenis: commit `ff2240f`.

**Stand:** stap A, B, C en D zijn klaar (29-12-2026). Betalen gaat met de echte Stripe in testmodus, de agenda is nog nagemaakt. Zolang dat zo is, weigert een build voor de echte site.
Alles staat op het testadres, met een nagemaakte agenda. Een tijd vastzetten en het betaalvak werken daar sinds 1-1-2027; een hele testbetaling met iDEAL is gelukt en de webhook kwam aan (200). Open vragen: [open-vragen.md](open-vragen.md).

## Wie doet wat
| Onderdeel | Wie |
|---|---|
| Agenda, werktijden, Emily's app | Setmore |
| Bevestiging en herinneringen | Setmore, **als dat ook werkt voor afspraken via de API** (testen) |
| Behandeling, tijd, gegevens, betalen | Onze site |
| iDEAL en uitbetaling aan Emily | Stripe |
| Tijd vasthouden, betaling controleren, afspraak maken | Onze server |

Stripe hoeft dus **niet** in Setmore gekoppeld te worden.

## De stappen van een boeking
1. Klant kiest nieuwe set, bijvullen of consult, en daarna de set (sinds 01-01-2027). Wie elders op de site al op een set, bijvulprijs of consult tikte, slaat dit over. Bij bijvullen vult ze eerst de datum van haar vorige afspraak in; die staat in `last` en bepaalt de week (`refillWeek()` in `rules.ts`, grenzen in `business.json`).
2. Klant kiest een tijd. De server vraagt de vrije tijden voor die behandeling op bij Setmore. Daarna vult de klant naam, telefoon en e-mail in en gaat akkoord met de policy.
3. De server controleert of de tijd nog vrij is, zet een tijdelijk blok in Setmore en maakt de betaling aan bij Stripe.
   Duur en bedrag komen altijd uit onze eigen data, nooit uit de browser.
4. Klant betaalt. Stripe meldt dat rechtstreeks aan de server (webhook). Die melding telt, niet de terugkeer van de klant naar de site.
5. De server vervangt het blok door een echte afspraak, met "€20 aanbetaald" in de notitie.
6. Niet op tijd betaald: **eerst de betaling annuleren bij Stripe, daarna pas het blok weghalen.** Zo kan niemand betalen voor een tijd die al weg is.

**Als het misgaat**
- Stripe stuurt dezelfde melding twee keer: er komt maar één afspraak.
- Betaald, maar Setmore geeft een fout: opnieuw proberen, het blok laten staan en Emily een melding sturen.
- Setmore onbereikbaar: geen tijden tonen, wel een WhatsApp-knop.

## Wat de Setmore API kan (v2, documentatie van 29-12-2026; lezen en schrijven getest op 31-12-2026 en 1-1-2027)
Bron: https://developers.setmore.com/ · Basis: `https://developer.setmore.com/api/v2`

| Nodig voor | Aanroep | Let op |
|---|---|---|
| Vrije tijden | `GET /slots` | Hoogstens 7 dagen per keer. Vraagt om een duur, niet om een dienst. `slot_limit` is de **stap in minuten**, geen maximum aantal: gebruik 15, net als haar Setmore-pagina |
| Tijd vasthouden | `POST /bookings/events` | Een blok zonder klant of dienst |
| Klant | `GET` en `POST /customers` | Een afspraak heeft precies één klant nodig |
| Afspraak | `POST /bookings` | `notes`, `cost` en `label` kunnen mee. Setmore weigert een dubbele boeking **niet** (getest) |
| Blok weg | `DELETE /bookings/{id}` | Werkt ook voor een blok. De boeking krijgt de status `CANCELLED`. Een tweede keer weghalen geeft een fout 500 |
| Sleutel | vaste refresh token per mail | Daarmee haalt de server steeds een token op. Dat is **2 uur** geldig (gemeten), niet 7 dagen zoals de documentatie zegt: kijk naar `expires_in` |

Er is geen testomgeving: alles gebeurt in de echte agenda. Webhooks worden niet genoemd, die hebben we ook niet nodig.

## Zo zit het boekscherm in elkaar (stap A)
| Bestand | Wat |
|---|---|
| `src/lib/booking/contract.ts` | Wat het scherm van de buitenwereld nodig heeft: `times`, `hold`, `find` en een betaalvak |
| `src/lib/booking/index.ts` | De enige plek die kiest: nagemaakt of echt |
| `src/lib/booking/api.ts` | De verbinding met onze server |
| `src/lib/booking/rules.ts` | Duur, regels en controles, gedeeld door scherm en server |
| `src/lib/booking/stripe.ts` | Het betaalvak van Stripe: iDEAL, kaart en Apple Pay |
| `src/lib/booking/fake.ts`, `trouble.ts`, `TestBar.astro`, `booking-test.json` | De testbalk. Gaat weg als Setmore werkt |
| `src/scripts/booking.ts`, `src/components/booking/Booking.astro` | Het scherm zelf |

- **Extra's horen bij de behandeling in het adres:** `#wet+wispy+remove-new`. Welke extra bij welke behandeling hoort staat in `ADD_ONS` in `rules.ts`, prijs en duur in `services.json`. De server controleert de combinatie zelf.
- **Fouten uitproberen:** tik op de roze testbalk (geen tijden, net bezet, 20 seconden vast, bevestiging blijft uit, storing). Daar staat ook hoe je een betaling laat lukken of mislukken, zie stap C hieronder.
- **Alles staat in het adres:** niets (nieuwe set, bijvullen of consult), `#new` en `#refill` (de set kiezen), `#wet` (tijden voor die behandeling), `#wet/2027-01-05T10:00`, en daarachter het nummer van de boeking. Daardoor werken terugknop, herladen en taalwissel. Na de bank komt de klant terug op `?booking=<nummer>`.
- **Het scherm gelooft de terugkeer van de bank niet**, maar vraagt de server hoe het staat (`held`, `processing`, `confirmed`, `expired`). Blijft de bevestiging uit, dan staat er: betaal niet nog een keer.
- **De klant kan terug en een andere tijd kiezen:** het scherm stuurt dan het nummer van de vorige boeking mee, zodat de server die loslaat.
- Naam, telefoon en e-mail blijven alleen in het tabblad van de klant staan tot de boeking bevestigd is of het tabblad dichtgaat. Staat in de privacyverklaring.
- **Een build voor de echte site stopt** zolang de agenda nagemaakt is (`TEST` in `rules.ts`). Zolang `TEST` aan staat, weigert de server ook sleutels voor echt geld.

## Zo zit de server in elkaar (stap B)
| Bestand | Wat |
|---|---|
| `server/worker.ts` | De deur: controleert alles wat binnenkomt op `/api/`. De rest is de gewone site |
| `server/desk.ts` | De balie: tijd vasthouden, vrijgeven, afspraak maken, opnieuw proberen. Weet niets van Setmore of Stripe |
| `server/outside.ts` | Wat de balie nodig heeft: `Calendar`, `Payments` en een melding aan Emily |
| `server/stripe.ts` | De betalingen bij Stripe, en de controle van de handtekening |
| `server/setmore.ts` | De echte agenda: vrije tijden, blok, afspraak en klanten herkennen |
| `server/test-desk.ts` | Kiest de agenda. Ook de nagemaakte agenda en de foutgevallen van de testbalk |
| `server/place.ts` | Waar de balie staat: opslag in de EU |
| `server/*.test.ts` | De tests, `npm run test`. `pretend-stripe.ts` en `pretend-setmore.ts` spelen daarin Stripe en Setmore na, zodat er niets online gaat |

- **Een melding van de bank is alleen een reden om te kijken.** De balie vraagt de betaling zelf hoe het staat. Daardoor maakt het niet uit of een melding dubbel, te laat of nooit komt.
- **Andere tijd kiezen:** eerst staat de nieuwe tijd vast, dan pas gaat de oude los. Mislukt de nieuwe, dan houdt de klant de oude. Blijkt de oude net betaald, dan wordt dat de afspraak en gaat de nieuwe weg.
- **Bank nog bezig als de tijd om is:** de tijd blijft vast tot duidelijk is of er betaald is.
- **Agenda geeft een fout na betaling:** opnieuw na 5, 10, 20, 40 seconden enzovoort, tot elke 10 minuten. Na drie mislukte pogingen krijgt Emily één melding. **Het versturen van die melding (e-mail) bestaat nog niet**; nu staat hij alleen in de log.
- **Klantgegevens** worden gewist zodra de boeking bevestigd of verlopen is. Foutmeldingen van buiten worden niet doorgegeven, omdat er een naam in kan staan.
- **Terug te zetten:** Cloudflare kan de opslag van een Durable Object tot 30 dagen terugzetten. Gewiste gegevens zijn dus zo lang nog te herstellen door wie bij het Cloudflare-account kan. Staat in de privacyverklaring.
- **Voor stap E:** elke aanroep van de agenda moet veilig te herhalen zijn. Setmore noemt daar niets voor, dus zoek eerst op ons boekingsnummer (in de notitie of het label) voordat je opnieuw een afspraak maakt.
  Vrije tijden vragen terwijl je eigen blok meetelt als vrij (`ignore`) kan `GET /slots` waarschijnlijk niet zelf.
- **Voor stap E, extra's:** de sleutel van een boeking kan extra's bevatten (`wet+wispy`). Zoek de Setmore-dienst op het deel voor de eerste `+` en zet de extra's in de notitie, anders weet Emily het niet.
  `free` krijgt ook `over`: zoveel minuten mogen na sluitingstijd vallen, maar niet door een andere afspraak. Vraag Setmore daarvoor waarschijnlijk twee keer: de behandeling binnen werktijd, en de hele duur zonder werktijden.
- **Voor stap F:** er is nog geen rem op iemand die expres veel tijden vastzet zonder te betalen. Cloudflare heeft daar een instelling voor per bezoeker.
- **Nagemaakte agenda:** testafspraken verdwijnen na een dag. Bij "betaald, maar de bevestiging blijft uit" komt de afspraak er na ongeveer 2,5 minuut alsnog.

## Zo zit Stripe in elkaar (stap C)
Documentatie gelezen op 29-12-2026, API-versie `2026-12-16.endive`.
- **Eén betaling (PaymentIntent) per boeking**, door de server gemaakt: €20, ons boekingsnummer, iDEAL en kaart. Apple Pay hoort bij kaart. Google Pay en Link staan uit.
- **Webhook `/api/stripe/`:** controleert de handtekening (en dat het bericht niet ouder is dan 5 minuten) en roept alleen `paymentChanged` aan. Uit het bericht komt alleen het nummer van de betaling; de balie vraagt Stripe zelf hoe het staat.
- **Annuleren:** eerst kijken, dan annuleren. Stripe laat soms ook een betaling annuleren die de bank nog verwerkt, en dat willen we niet.
- **Geen naam, telefoon of e-mail naar Stripe.** Het betaalvak vraagt bij iDEAL standaard om een volledige naam. Dat bleek niet nodig: we starten iDEAL zonder, en in Stripe zijn die velden leeg.
  Bij een kaart vraagt Stripe alleen nummer, datum en code. Die gaan rechtstreeks naar Stripe, nooit langs ons.
- **iDEAL heet nu "iDEAL | Wero".** Stripe meldt dat Wero in 2026 en 2027 iDEAL vervangt. Kijk vóór livegang wat daarvoor nodig is.

**Betalen zonder echt geld:** bij iDEAL kies je op de testpagina van Stripe *Authorize* of *Fail*. Kaarten: `4242 4242 4242 4242` lukt, `4000 0027 6000 3184` vraagt om bevestiging,
`4000 0000 0000 0002` wordt geweigerd. Datum in de toekomst, willekeurige code. iDEAL dat "nog in behandeling" is kun je bij Stripe niet nabootsen; dat dekken alleen de tests.

**Wat Stripe plaatst.** Gemeten op 29-12-2026 in Chromium. Vóór de betaalstap: niets, geen verzoek en geen cookie.
**Sinds stap D staat de extra fraudecontrole uit** (`advancedFraudSignals: false` in `src/lib/booking/stripe.ts`). Daardoor vervallen de eerste, tweede en vierde regel hieronder. Vanaf de betaalstap:
| Wat | Hoe lang | Waarvoor |
|---|---|---|
| ~~Cookie `__stripe_mid` op onze site~~ (uit) | 1 jaar | Fraude herkennen |
| ~~Cookie `__stripe_sid` op onze site~~ (uit) | 30 minuten | Fraude herkennen |
| Verzoeken naar `js.stripe.com` (ongeveer 380 KB) | | Het betaalvak. Stripe ziet daarbij het IP-adres |
| ~~Volgens Stripe ook naar `m.stripe.com`~~ (uit) | | Kenmerken van het apparaat en gedrag op de betaalpagina, tegen fraude. Volgens Stripe niet voor reclame |
| Onzichtbare controle van hCaptcha, via een venster van `js.stripe.com` | | Robots tegenhouden. Uit te zetten via Stripe Support |
| Bij iDEAL: `pm-redirects.stripe.com` en daarna de bank | | De betaling |

Verzoeken die Stripe binnen zijn eigen vensters doet, kon ik niet meten; die regels komen uit de documentatie. Stripe raadt af de fraudecontrole uit te zetten,
omdat het misbruik met gestolen kaarten makkelijker maakt. Zien we dat ooit gebeuren, zet hem dan weer aan en pas **tegelijk** de privacyverklaring aan.

**Is er toestemming nodig voor die cookies?** Opgezocht op 29-12-2026, geen juridisch advies.
- Geen toestemming nodig als een cookie strikt noodzakelijk is voor de dienst die de gebruiker vraagt: [artikel 11.7a Telecommunicatiewet, lid 3](https://zoek.officielebekendmakingen.nl/stb-2015-100.html) (tekst van 2015). Vertellen dat je ze plaatst moet volgens [Ondernemersplein](https://ondernemersplein.overheid.nl/gebruik-van-cookies-op-uw-website) wel.
- De Europese toezichthouders maken een uitzondering voor beveiligingscookies van de gevraagde dienst, ook als die langer blijven staan ([WP194, 3.3](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2012/wp194_en.pdf)). Fraudecontrole bij betalen noemen ze niet.
- Stripe noemt fraudecontrole essentieel in zijn [cookiebeleid](https://stripe.com/legal/cookies-policy), maar laat uitleg en toestemming over aan de site ([Privacy Center](https://stripe.com/legal/privacy-center)).
- Niet gelukt: de site van de Autoriteit Persoonsgegevens en de actuele wettekst op wetten.overheid.nl weigerden automatisch openen. Er ligt een Europees voorstel voor nieuwe cookieregels; dat is nog geen wet.
- **Gekozen: controle uit.** Dan staan er geen cookies op onze site en speelt de vraag daar niet. Wat Stripe binnen zijn eigen betaalvak opslaat blijft open.

## De teksten (stap D)
Privacyverklaring, policy, boekscherm, footer en contact zijn aangepast in NL en EN (29-12-2026).

**Nog nakijken**
- [ ] **Emily:** klopt het KvK-nummer en e-mailadres, en leest ze die mail? Hoe lang bewaart ze afspraken en berichten? Klopt de regel over foto's? Zijn haar klantgegevens in Setmore zoals beschreven?
- [ ] **Deskundige:** mag de onzichtbare robotcontrole van Stripe zonder toestemming? Is "alleen als jij dat goed vindt" genoeg bij een allergie die iemand in de opmerking zet (gezondheidsgegeven), of moet daar een apart vinkje bij? Zijn er verwerkersovereenkomsten nodig met Cloudflare en Setmore? Mag de aanbetaling ook bij op tijd annuleren worden gehouden?

**In stap E erbij, pas als getest is dat Setmore het echt verstuurt** (NL en EN, in `src/i18n/*/booking.json`)
| Waar | Nederlands | Engels |
|---|---|---|
| Eerste regel van `done.list` | Je krijgt een bevestiging per e-mail. | You'll get a confirmation by email. |
| Onder het e-mailveld, nieuw `details.emailWhy` | Hierop krijg je je bevestiging. | I'll send your confirmation here. |
| `done.list`, alleen als er herinneringen zijn | Voor je afspraak krijg je een herinnering. | You'll get a reminder before your appointment. |

Verder in stap E: de regel over Setmore in de privacyverklaring staat nu met een stippellijn. Haal die weg als hij klopt, en noem erbij dat Setmore de berichten verstuurt.

**Voor livegang:**
- [x] **KvK-nummer op de site:** Stripe eist dat voor iDEAL bij een Nederlands bedrijf, plus minstens twee contactgegevens. Staat in de footer en de privacyverklaring; e-mail en telefoon op Contact (29-12-2026)
- [ ] Apple Pay: domein aanmelden bij Stripe. Werkt alleen op `https` en is dus **nog niet getest**
- [ ] Webhook aanmaken in Stripe voor het echte adres, en nieuwe sleutels van Emily's account

## Techniek
- **Server op Cloudflare Workers**, naast de statische site. Sleutels van Stripe en Setmore staan alleen daar, nooit in de repo of een chat.
- **Eén Durable Object** voor de lopende boekingen: handelt aanvragen één voor één af (geen dubbele boekingen) en ruimt met een timer onbetaalde blokken op.
  Klantgegevens staan er alleen zolang de boeking loopt. Past in het gratis pakket (opgezocht op 29-12-2026): 100.000 aanvragen per dag, timers inbegrepen, en alleen met SQLite-opslag.
- **Agenda als los onderdeel met twee versies:** een nagemaakte agenda (nu) en Setmore (later). Het boekscherm merkt het verschil niet.
- **Stripe:** een betaling is te annuleren zolang hij niet gelukt is, daarna niet meer. Lukt annuleren niet, kijk dan of er toch betaald is en maak de afspraak.

## Wat we nu al kunnen doen
| Stap | Wat | Wachten op Emily? |
|---|---|---|
| **A. Boekscherm** ✅ | Alle schermen op 375px, NL en EN: tijd kiezen, gegevens, betalen, bevestigd, mislukt, geen tijden, storing. Met nagemaakte agenda en nagemaakte betaling | Nee |
| **B. Server** ✅ | Vasthouden, vrijgeven, afspraak maken, dubbele meldingen. Met tests voor elk geval onder "Als het misgaat" | Nee |
| **C. Stripe** ✅ | Echt Stripe-element met iDEAL, kaart en Apple Pay, in de testomgeving zonder echt geld | Nee |
| **D. Teksten** ✅ | Policy, privacyverklaring (Stripe erbij, wat we bewaren) en de bevestiging, NL en EN | Nee, Emily leest na |
| **E. Setmore** ⏳ | Aansluiting gebouwd (1-1-2027), staat standaard uit. Eén hele boeking gelukt. Nog: de melding aan Emily, en de teksten over de bevestiging | **Ja:** antwoorden op de vragen |
| **F. Overzetten** | Testen op echte telefoons en in de Instagram-browser, iframe eruit, losse Setmore-pagina dicht of nergens meer gelinkt | Ja |

Alles gebeurt op `main`: tot livegang werken we zonder branches (29-12-2026).

## Uitkomst van de test die alleen leest (31-12-2026)
Alleen `GET`, klantenlijst en afspraken niet geopend. Vrije tijden vergeleken voor 18 t/m 31 januari 2027.
- De sleutel werkt. Emily's id klopt, en van alle gekoppelde behandelingen zijn id, prijs en duur gelijk aan `services.json`.
- **Vrije tijden zijn gelijk aan haar Setmore-pagina** voor drie behandelingen (105, 135 en 150 minuten), ook rond haar pauze op dinsdag (15:00-19:30).
- **`account_id`** staat bij elke dienst in `GET /services`. Het is niet de `user_id` uit het token.
- **De tijd na een afspraak staat per dienst in Setmore** (`buffer.after`), maar `GET /slots` telt hem niet mee. Tel hem zelf bij de duur op; dan klopt het. Nu: nieuwe sets 0, Butterfly 15, bijvullen meestal 10 (anime en volume week 3: 0), consult 0.
- **`working_hours` maakte geen verschil:** ook met `false` komen er geen tijden na sluitingstijd. Extra's die uitlopen moeten we dus zelf regelen: de hele duur past, óf de behandeling past, loopt alleen na sluitingstijd uit en daar staat geen afspraak (`GET /bookings/staffs/{id}`).
- Een aanroep duurt meestal 0,2 seconde. Eén keer kwam er binnen 15 seconden geen antwoord; meteen opnieuw proberen werkte in de volgende ronde. Vraag 8 weken dus tegelijk op, met één herhaling.
- Er staan twee medewerkers in Setmore. Gebruik altijd Emily's id uit `business.json`.

## Uitkomst van de proef in de echte agenda (1-1-2027)
Met Emily erbij, op 24 februari 2027 en met gegevens van de gebruiker. Alles is weer opgeruimd en gecontroleerd.
- **Blok:** staat meteen in de agenda en haalt de tijd weg uit `GET /slots`. Na het weghalen gaf `GET /slots` de tijd nog even als bezet, bij de volgende controle was hij vrij.
- **Dubbele afspraak:** Setmore neemt een tweede afspraak op dezelfde tijd gewoon aan. **Onze server moet vlak voor het vastzetten zelf kijken of de tijd vrij is.** Een klein risico blijft: iemand boekt op precies dat moment via de losse Setmore-pagina. Daarom gaat die dicht in stap F.
- **Dubbele klant:** Setmore maakt zonder waarschuwing een tweede klant met hetzelfde e-mailadres en nummer. "Klanten herkennen" hieronder is dus nodig. Een nieuwe klant staat meteen in de lijst.
- **Bevestiging:** de klant krijgt er een bij een afspraak via de API (bevestigd door de gebruiker). Nog niet bekend: de taal, of het adres erin staat, en of er herinneringen en annuleringen komen.
- **Ons boekingsnummer** kan in `meta_data` en komt terug in `GET /bookings/staffs/{id}`. Zoek daarop voordat je opnieuw een afspraak maakt; dan hoeft het nummer niet in de notitie.
- **Weghalen is niet veilig te herhalen:** de tweede keer geeft een fout 500. Kijk dus eerst of de boeking nog in de lijst staat (weggehaalde boekingen staan er niet in).
- **Hoe ver vooruit:** op haar Setmore-pagina kan boeken nu alleen tot eind januari, maar de API negeert die instelling. Alleen onze `weeksAhead` telt.

## Zo zit Setmore in elkaar (stap E, 1-1-2027)
- **De echte agenda staat standaard uit.** Hij gaat aan met `CALENDAR=setmore`, lokaal met `npm run dev:setmore`. Zet hem **niet** aan op het testadres: daar kan iedereen met een testkaart betalen, en dan komen er nepafspraken in Emily's agenda.
- **Vrije tijden rekenen we zelf uit**, uit haar werktijden en afspraken (twee aanroepen), niet met `GET /slots`. Op 1-1-2027 was dat voor 8 weken op alle 56 dagen gelijk aan Setmore. Zo tellen ook de rusttijd per dienst, extra's na sluitingstijd en het eigen blok van een klant goed mee, zonder vertraging na het weghalen. Vrije dagen staan bij Setmore als één lange afspraak (`OFFHOURS`) en tellen dus mee. Niet bekend: of een gekoppelde Google Agenda ook in die lijst staat.
- **Ons boekingsnummer staat in `source`** (`lashymeow-<nummer>`), bij het blok en bij de afspraak. Vóór elke afspraak en elk weghalen kijkt de server eerst wat er al staat.
- **Eerst de afspraak, dan het blok weg.** Setmore staat die overlap toe, en mislukt de afspraak dan blijft het blok staan.
- **Een blok waar geen antwoord op kwam** kan later alsnog verschijnen. De balie kijkt daarom na 5 minuten nog een keer.
- **Voor livegang:** `CALENDAR=setmore` op de server én bij het bouwen, `TEST` uit, en beginnen met een lege balie: een testboeking die nog loopt zou anders in de echte agenda komen. Een build voor de echte site weigert zonder die eerste twee.

- **Eén hele boeking gedaan in de echte agenda (1-1-2027):** boekscherm, blok, testkaart, afspraak. Tijd, prijs met extra, notitie en klant klopten, en het blok was weg. Ongeveer 5 seconden na het betalen stond de bevestiging er. Nog niet in het echt getest: iDEAL met deze agenda, en een bestaande klant herkennen.
- **`npm run dev:setmore` start niet naast een gewone `npm run dev`:** Astro staat maar één ontwikkelserver per project toe.

## Klanten herkennen (gebouwd op 1-1-2027)
Emily's klacht: vaste klanten staan dubbel in Setmore, en klanten die willen verzetten boeken opnieuw. Inloggen in Setmore staat daarom niet aan; onze server lost het op.
De API kan niet zoeken en weigert volgens de documentatie geen dubbele klant. Vlak voor het maken van de afspraak haalt de server dus de hele klantenlijst op (100 per keer) en vergelijkt zelf:

| Wat klopt | Wat de server doet |
|---|---|
| Zelfde e-mail (hoofdletters en spaties tellen niet) | Bestaande klant gebruiken |
| Zelfde telefoon (`06 12…`, `+31 6 12…` en `0031 6 12…` zijn gelijk) en zelfde voornaam | Bestaande klant gebruiken |
| Zelfde telefoon, andere voornaam (bijvoorbeeld moeder en dochter) | Nieuwe klant, met een regel voor Emily in de notitie |
| Niets | Nieuwe klant |
| Meer klanten passen | E-mail gaat voor telefoon, daarna de eerste in de lijst. In de notitie: "staat dubbel, samenvoegen" |

- **Een bestaande klantkaart nooit aanpassen.** Anders kan iemand met andermans e-mailadres het telefoonnummer op die kaart veranderen, en daarheen stuurt Emily haar adres. Wijkt er iets af, dan staan de ingevulde gegevens in de notitie.
- **Heeft de klant al een afspraak in de toekomst**, dan staat dat in de notitie van de nieuwe. De klant krijgt het niet te zien: anders kan iedereen nagaan of iemand een afspraak heeft.
- Lukt het ophalen van de lijst niet, dan geen klant maken maar later opnieuw proberen. De balie doet dat al.
- De lijst wordt niet bewaard en komt niet in de log.
- Dit geldt alleen voor boekingen via onze site. Op de losse Setmore-pagina en met de hand kan er nog een dubbele klant bij komen.

## De proef met Setmore (stap E)
Op een rustig moment, met Emily erbij en met eigen testgegevens:
- [x] Kloppen de vrije tijden met wat Setmore zelf toont, ook rond werktijden en vrije dagen? Ja, zie de uitkomst hierboven
- [x] Haalt een blok de tijd weg, en gaat het weer weg? Ja, via de API. Op de losse Setmore-pagina niet te zien, omdat februari daar nog dicht is
- [x] Kan een afspraak over een bestaande afspraak heen? Ja, dus onze server moet dat zelf tegenhouden
- [x] Krijgt de klant een bevestiging bij een afspraak via de API? Ja
- [ ] Krijgt de klant ook herinneringen? Zo niet, dan sturen we die zelf
- [x] Maakt Setmore een tweede klant bij hetzelfde e-mailadres? Ja. Staat een nieuwe klant meteen in de lijst? Ja
- [ ] Naar welk adres gaat de bevestiging als de klant een ander e-mailadres invult dan op de bestaande kaart?
- [x] Zijn de id's van diensten en Emily gelijk aan die in `services.json` en `business.json`?

## Keuzes voor de gebruiker en Emily
In stap A zijn de voorstellen gebruikt. De eerste drie staan in `src/data/business.json` bij `booking`; de nagemaakte agenda rekent nog zonder tijd tussen afspraken.

| Vraag | Voorstel |
|---|---|
| Hoe kort van tevoren mag iemand boeken? | 24 uur, past bij de annuleerregel |
| Hoe ver vooruit? | 8 weken. Emily: op Setmore is het nu ongeveer een maand, welke wordt het? |
| Hoe lang houden we een tijd vast? | 15 minuten |
| Hoeveel tijd tussen twee afspraken? | Zoals het per dienst in Setmore staat. Emily: klopt 0 minuten na de meeste nieuwe sets? |
| Kan de klant extra's meeboeken? | Ja, sinds 31-12-2026: wispy of spikes, en oude set verwijderen. De rest via de opmerking |
| Waar krijgt Emily een melding als er iets misgaat? | E-mail |
| Naast iDEAL ook kaart en Apple Pay? | Ja, voor internationale studenten |
| **Hosting:** Hostinger was gekozen voor een statische site, maar de server draait daar niet zomaar | Hele site op Cloudflare, domein blijft bij Hostinger. Beslissen vóór livegang |

## Wat Emily regelt
- [ ] Setmore Pro (proefperiode of per maand)
- [x] API-toegang (beta) gekregen op 31-12-2026
- [x] Refresh token staat lokaal in `.dev.vars` als `SETMORE_REFRESH_TOKEN` (31-12-2026)
- [ ] **Vóór livegang:** nieuwe refresh token vragen via api@setmore.com en de oude laten intrekken, want deze stond in een chat
- [ ] In dezelfde mail vragen of API-afspraken bevestigingen en herinneringen versturen, en of dubbele boekingen geweigerd worden
- [x] Verplicht inloggen in Setmore uit (31-12-2026, volgens de gebruiker)
- [ ] Dubbele klanten in Setmore één keer samenvoegen, vóór stap E: Customers in de webversie, vink ze aan, *Merge Selected* ([uitleg](https://support.setmore.com/en/articles/490905-merge-or-delete-multiple-customers))
- [ ] Stripe-account, met iDEAL aan. Niet koppelen in Setmore
- [x] KvK-nummer: 42269115

## Kosten
Setmore Pro $5 per maand bij jaarbetaling (los per maand duurder, eerder genoteerd als $12). Stripe €0,29 per iDEAL-betaling en 1,5% + €0,25 per gewone Europese kaart,
zonder maandkosten. Opgezocht op 29-12-2026.
