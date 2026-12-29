# Bouwplan: eigen boekscherm met iDEAL (29-12-2026)

**Besloten:** Setmore blijft de agenda. Wij bouwen het hele boekscherm zelf, met een Stripe-element voor de aanbetaling van €20.
Ons eigen stukje server verbindt de twee. Reden: Setmore noemt geen iDEAL bij zijn betaalmethodes.
Het eigen boekscherm staat al op `main` en dus op het testadres, met de testbalk in beeld. De vorige boekpagina (Setmore in een iframe) staat in de geschiedenis: commit `ff2240f`.

**Stand:** stap A, B, C en D zijn klaar (29-12-2026). Betalen gaat met de echte Stripe in testmodus, de agenda is nog nagemaakt. Zolang dat zo is, weigert een build voor de echte site.
Stap C en D zijn lokaal getest en staan **nog niet op het testadres**: eerst moeten daar de sleutels staan, zie [tech.md](tech.md).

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
1. Klant kiest een tijd. De server vraagt de vrije tijden op bij Setmore, met ruimte voor de langste behandeling.
2. Klant kiest een behandeling (of had die al gekozen: dan toont stap 1 de tijden daarvoor), vult naam, telefoon en e-mail in en gaat akkoord met de policy.
3. De server controleert of de tijd nog vrij is, zet een tijdelijk blok in Setmore en maakt de betaling aan bij Stripe.
   Duur en bedrag komen altijd uit onze eigen data, nooit uit de browser.
4. Klant betaalt. Stripe meldt dat rechtstreeks aan de server (webhook). Die melding telt, niet de terugkeer van de klant naar de site.
5. De server vervangt het blok door een echte afspraak, met "€20 aanbetaald" in de notitie.
6. Niet op tijd betaald: **eerst de betaling annuleren bij Stripe, daarna pas het blok weghalen.** Zo kan niemand betalen voor een tijd die al weg is.

**Als het misgaat**
- Stripe stuurt dezelfde melding twee keer: er komt maar één afspraak.
- Betaald, maar Setmore geeft een fout: opnieuw proberen, het blok laten staan en Emily een melding sturen.
- Setmore onbereikbaar: geen tijden tonen, wel een WhatsApp-knop.

## Wat de Setmore API kan (v2, documentatie gelezen op 29-12-2026, nog niet getest)
Bron: https://developers.setmore.com/ · Basis: `https://developer.setmore.com/api/v2`

| Nodig voor | Aanroep | Let op |
|---|---|---|
| Vrije tijden | `GET /slots` | Hoogstens 7 dagen per keer. Vraagt om een duur, niet om een dienst. `working_hours` staat standaard **uit** en `slot_limit` op 15 (max. 100): zelf meegeven |
| Tijd vasthouden | `POST /bookings/events` | Een blok zonder klant of dienst |
| Klant | `GET` en `POST /customers` | Een afspraak heeft precies één klant nodig |
| Afspraak | `POST /bookings` | `notes`, `cost` en `label` kunnen mee. Er staat niet bij of Setmore een dubbele boeking weigert |
| Blok weg | `DELETE /bookings/{id}` | Volgens de documentatie voor boekingen; testen of het ook voor een blok werkt |
| Sleutel | vaste refresh token per mail | Daarmee haalt de server steeds een token op dat ongeveer 7 dagen geldig is |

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

- **Fouten uitproberen:** tik op de roze testbalk (geen tijden, net bezet, 20 seconden vast, bevestiging blijft uit, storing). Daar staat ook hoe je een betaling laat lukken of mislukken, zie stap C hieronder.
- **Alles staat in het adres:** niets (agenda voor elke behandeling), `#choose/2027-01-05T10:00` (behandeling kiezen bij die tijd), `#wet` (tijden voor één behandeling), `#choose` (eerst de behandeling), `#wet/2027-01-05T10:00`, en daarachter het nummer van de boeking. Daardoor werken terugknop, herladen en taalwissel. Na de bank komt de klant terug op `?booking=<nummer>`.
- **Het scherm gelooft de terugkeer van de bank niet**, maar vraagt de server hoe het staat (`held`, `processing`, `confirmed`, `expired`). Blijft de bevestiging uit, dan staat er: betaal niet nog een keer.
- **De klant kan terug en een andere tijd kiezen:** het scherm stuurt dan het nummer van de vorige boeking mee, zodat de server die loslaat.
- Naam, telefoon en e-mail blijven alleen in het tabblad van de klant staan tot de boeking bevestigd is of het tabblad dichtgaat. Staat in de privacyverklaring.
- **Een build voor de echte site stopt** zolang de agenda nagemaakt is (`TEST` in `rules.ts`). Zolang `TEST` aan staat, weigert de server ook sleutels voor echt geld.

## Zo zit de server in elkaar (stap B)
| Bestand | Wat |
|---|---|
| `server/worker.ts` | De deur: controleert alles wat binnenkomt op `/api/`. De rest is de gewone site |
| `server/desk.ts` | De balie: tijd vasthouden, vrijgeven, afspraak maken, opnieuw proberen. Weet niets van Setmore of Stripe |
| `server/outside.ts` | Wat de balie nodig heeft: `Calendar`, `Payments` en een melding aan Emily. **Stap E vult hier nog de agenda in** |
| `server/stripe.ts` | De betalingen bij Stripe, en de controle van de handtekening |
| `server/test-desk.ts` | De nagemaakte agenda en de foutgevallen van de testbalk |
| `server/place.ts` | Waar de balie staat: opslag in de EU |
| `server/*.test.ts` | De tests, `npm run test`. `pretend-stripe.ts` speelt daarin Stripe na, zodat er niets online gaat |

- **Een melding van de bank is alleen een reden om te kijken.** De balie vraagt de betaling zelf hoe het staat. Daardoor maakt het niet uit of een melding dubbel, te laat of nooit komt.
- **Andere tijd kiezen:** eerst staat de nieuwe tijd vast, dan pas gaat de oude los. Mislukt de nieuwe, dan houdt de klant de oude. Blijkt de oude net betaald, dan wordt dat de afspraak en gaat de nieuwe weg.
- **Bank nog bezig als de tijd om is:** de tijd blijft vast tot duidelijk is of er betaald is.
- **Agenda geeft een fout na betaling:** opnieuw na 5, 10, 20, 40 seconden enzovoort, tot elke 10 minuten. Na drie mislukte pogingen krijgt Emily één melding. **Het versturen van die melding (e-mail) bestaat nog niet**; nu staat hij alleen in de log.
- **Klantgegevens** worden gewist zodra de boeking bevestigd of verlopen is. Foutmeldingen van buiten worden niet doorgegeven, omdat er een naam in kan staan.
- **Terug te zetten:** Cloudflare kan de opslag van een Durable Object tot 30 dagen terugzetten. Gewiste gegevens zijn dus zo lang nog te herstellen door wie bij het Cloudflare-account kan. Staat in de privacyverklaring.
- **Voor stap E:** elke aanroep van de agenda moet veilig te herhalen zijn. Setmore noemt daar niets voor, dus zoek eerst op ons boekingsnummer (in de notitie of het label) voordat je opnieuw een afspraak maakt.
  Vrije tijden vragen terwijl je eigen blok meetelt als vrij (`ignore`) kan `GET /slots` waarschijnlijk niet zelf.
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
| **E. Setmore** | De proef hieronder, daarna de nagemaakte agenda vervangen | **Ja: API-toegang** |
| **F. Overzetten** | Testen op echte telefoons en in de Instagram-browser, iframe eruit, losse Setmore-pagina dicht of nergens meer gelinkt | Ja |

Alles gebeurt op `main`: tot livegang werken we zonder branches (29-12-2026).

## De proef met Setmore (stap E)
Op een rustig moment, met Emily erbij en met eigen testgegevens:
- [ ] Kloppen de vrije tijden met wat Setmore zelf toont, ook rond werktijden en vrije dagen?
- [ ] Haalt een blok de tijd weg, ook op de losse Setmore-pagina? Gaat het blok weer weg?
- [ ] Kan een afspraak over een bestaande afspraak heen? Dan moet onze server dat zelf tegenhouden.
- [ ] Krijgt de klant een bevestiging en herinneringen bij een afspraak via de API? Zo niet, dan sturen we die zelf.
- [ ] Zijn de id's van diensten en Emily gelijk aan die in `services.json` en `business.json`?

## Keuzes voor de gebruiker en Emily
In stap A zijn de voorstellen gebruikt. De eerste drie staan in `src/data/business.json` bij `booking`; de nagemaakte agenda rekent nog zonder tijd tussen afspraken.

| Vraag | Voorstel |
|---|---|
| Hoe kort van tevoren mag iemand boeken? | 24 uur, past bij de annuleerregel |
| Hoe ver vooruit? | 8 weken |
| Hoe lang houden we een tijd vast? | 15 minuten |
| Hoeveel tijd tussen twee afspraken? | Emily |
| Kan de klant extra's meeboeken? | Eerste versie niet; wel een veld voor een opmerking |
| Waar krijgt Emily een melding als er iets misgaat? | E-mail |
| Naast iDEAL ook kaart en Apple Pay? | Ja, voor internationale studenten |
| **Hosting:** Hostinger was gekozen voor een statische site, maar de server draait daar niet zomaar | Hele site op Cloudflare, domein blijft bij Hostinger. Beslissen vóór livegang |

## Wat Emily regelt
- [ ] Setmore Pro (proefperiode of per maand)
- [ ] API-toegang via api@setmore.com. Vraag meteen of API-afspraken bevestigingen en herinneringen versturen, en of dubbele boekingen geweigerd worden
- [ ] Stripe-account, met iDEAL aan. Niet koppelen in Setmore
- [x] KvK-nummer: 42269115

## Kosten
Setmore Pro $5 per maand bij jaarbetaling (los per maand duurder, eerder genoteerd als $12). Stripe €0,29 per iDEAL-betaling en 1,5% + €0,25 per gewone Europese kaart,
zonder maandkosten. Opgezocht op 29-12-2026.
