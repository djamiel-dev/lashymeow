# Bouwplan: eigen boekscherm met iDEAL (29-12-2026)

**Besloten:** Setmore blijft de agenda. Wij bouwen het hele boekscherm zelf, met een Stripe-element voor de aanbetaling van €20.
Ons eigen stukje server verbindt de twee. Reden: Setmore noemt geen iDEAL bij zijn betaalmethodes.
Tot dit werkt blijft op `main` de huidige boekpagina (Setmore in een iframe) staan.

**Stand:** stap A is gebouwd op de branch `own-booking-screen` (29-12-2026). Niet samenvoegen met `main` voor stap F.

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
1. Klant kiest een behandeling. De server vraagt de vrije tijden op bij Setmore.
2. Klant kiest een tijd, vult naam, telefoon en e-mail in en gaat akkoord met de policy.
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
| `src/lib/booking/contract.ts` | Wat het scherm van de buitenwereld nodig heeft: `times`, `hold`, `find` en een betaalvak. **Stap B bouwt precies dit na** |
| `src/lib/booking/index.ts` | De enige plek die kiest: nagemaakt of echt |
| `src/lib/booking/fake.ts`, `TestBar.astro`, `testbank.astro`, `booking-test.json` | Alles wat nagemaakt is. Gaat weg als Stripe en Setmore werken |
| `src/scripts/booking.ts`, `src/components/booking/Booking.astro` | Het scherm zelf |

- **Fouten uitproberen:** tik op de roze testbalk (geen tijden, net bezet, 20 seconden vast, storing). Een betaling laten mislukken doe je bij de testbank.
- **Alles staat in het adres:** `#wet`, `#wet/2027-01-05T10:00`, en daarachter het nummer van de boeking. Daardoor werken terugknop, herladen en taalwissel. Na de bank komt de klant terug op `?booking=<nummer>`.
- **Het scherm gelooft de terugkeer van de bank niet**, maar vraagt de server hoe het staat (`held`, `processing`, `confirmed`, `expired`). Blijft de bevestiging uit, dan staat er: betaal niet nog een keer.
- **De klant kan terug en een andere tijd kiezen:** het scherm stuurt dan het nummer van de vorige boeking mee, zodat de server die loslaat.
- Naam, telefoon en e-mail blijven alleen in het tabblad van de klant staan tot de boeking bevestigd is. Hoort in de privacyverklaring (stap D).
- **Een build voor de echte site stopt** zolang de agenda en betaling nagemaakt zijn.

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
| **B. Server** | Vasthouden, vrijgeven, afspraak maken, dubbele meldingen. Met tests voor elk geval onder "Als het misgaat" | Nee |
| **C. Stripe** | Echt Stripe-element met iDEAL, in de testomgeving zonder echt geld | Alleen testsleutels |
| **D. Teksten** | Policy, privacyverklaring (Stripe erbij, wat we bewaren) en de bevestiging, NL en EN | Nee, Emily leest na |
| **E. Setmore** | De proef hieronder, daarna de nagemaakte agenda vervangen | **Ja: API-toegang** |
| **F. Overzetten** | Testen op echte telefoons en in de Instagram-browser, iframe eruit, losse Setmore-pagina dicht of nergens meer gelinkt | Ja |

A t/m D gebeuren op een aparte branch, zodat de huidige boekpagina blijft werken.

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
- [ ] KvK-nummer (waarschijnlijk nodig voor Stripe)

## Kosten
Setmore Pro $5 per maand bij jaarbetaling (los per maand duurder, eerder genoteerd als $12). Stripe €0,29 per iDEAL-betaling en 1,5% + €0,25 per gewone Europese kaart,
zonder maandkosten. Opgezocht op 29-12-2026.
