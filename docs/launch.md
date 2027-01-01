# Livegang op Cloudflare (plan, 1-1-2027)

Besloten op 1-1-2027: **de hele site draait op Cloudflare, het domein lashymeow.com blijft geregistreerd bij Hostinger.**
Dit is het plan en de checklist. **Begin pas aan deel C en D als de gebruiker zegt dat we live gaan.** Deel A en B mogen eerder.

## Hoe het wordt
| Wat | Waar |
|---|---|
| Domein lashymeow.com | Blijft van Emily, bij Hostinger. Daar betaalt ze alleen nog de verlenging |
| DNS (waar het domein naartoe wijst) | Cloudflare, gratis pakket |
| Echte site met boekserver | Cloudflare, als **tweede project** naast het testadres |
| Testadres | Blijft bestaan, met nagemaakte agenda en testbetalingen |
| E-mail op het domein | Voorstel: `hallo@lashymeow.com`, doorgestuurd naar haar Gmail |
| Oude WordPress-site | Was op 1-1-2027 al niet meer te zien. Uitzoeken of hij nog bij Hostinger staat |

**Waarom twee projecten (voorstel):** test en echt delen dan nooit sleutels, agenda of boekingen. De echte site begint vanzelf met een lege boekserver, en wat we uitproberen raakt geen klanten.
De echte site volgt `main`, want daar komen ook Emily's prijzen (Pages CMS) en de Instagram-foto's binnen. Het testadres volgt dan een aparte branch `test`. Tot livegang blijft alles zoals het is.

## Stand van het domein (gemeten op 1-1-2027)
- **Het domein loopt af op 16-5-2027** (geregistreerd op 16-5-2026). Verlengen is het eerste wat geregeld moet zijn: verloopt het, dan is het adres weg.
- **Er staat nu de lege parkeerpagina van Hostinger**, niet de WordPress-site die we eerder zagen, en `https` werkt niet. Onbekend waarom: misschien is het hostingpakket verlopen of losgekoppeld.
- Geen e-mail ingesteld (geen MX-regel), DNSSEC staat uit.

## A. Domein naar Cloudflare (kan al vóór livegang)
Er staat nu geen werkende site, dus bezoekers merken hier niets van.
- [ ] **Emily, eerst:** automatische verlenging van het domein aan, met een geldige betaalmethode.
- [ ] **Gebruiker en Emily:** inloggen bij Hostinger. Noteer tot wanneer **domein** en **hosting** betaald zijn, en of het domein los van het hostingpakket verlengd wordt.
- [ ] **Besluit:** in welk Cloudflare-account? Domein en site moeten in hetzelfde account staan. Nu is dat het account van de gebruiker; Emily kan als lid worden toegevoegd.
- [ ] Domein toevoegen in Cloudflare (gratis pakket) en alle gevonden DNS-regels vergelijken met die bij Hostinger.
- [ ] Nog eens kijken of DNSSEC uit staat bij Hostinger. Staat het aan, zet het dan eerst uit, anders kan het domein onbereikbaar worden.
- [ ] Nameservers bij Hostinger vervangen door de twee van Cloudflare. **Terugzetten kan:** nu zijn het `pixel.dns-parking.com` en `byte.dns-parking.com` (1-1-2027).
- [ ] Controleren dat Cloudflare het domein als actief toont.

## B. E-mail (kan direct na A)
Op 1-1-2027 had lashymeow.com geen e-mail ingesteld (geen MX-regel), dus er kan niets verloren gaan. Emily gebruikt lashymeow@gmail.com.
- [ ] **Besluit Emily:** wil ze een adres op haar domein, en welk? Voorstel: `hallo@lashymeow.com`.
- [ ] **Ontvangen:** Email Routing van Cloudflare stuurt het gratis door naar haar Gmail. Ze bevestigt haar Gmail-adres met een link.
- [ ] **Versturen vanaf dat adres:** kan niet met Email Routing alleen. Gmail heeft "Verzenden als", maar de uitleg die we vonden is niet van Google of Cloudflare zelf. Eerst uitzoeken en testen; tot die tijd antwoordt ze vanaf Gmail.
- [ ] Werkt het, pas dan het adres aan in `src/data/business.json`, Stripe, Setmore en het Google Bedrijfsprofiel.
- [ ] **Melding aan Emily** (betaald, maar niet in haar agenda): onze server kan via Cloudflare **gratis mailen naar een bevestigd adres**. Er is dan geen aparte maildienst nodig. Hiervoor moeten A en het bevestigen van haar Gmail klaar zijn.
  Zet geen klantgegevens in die mail, alleen de behandeling en het moment. De tests moeten ook een mislukte mail dekken.

## C. Techniek klaarzetten
**Claude**
- [ ] `TEST` in `src/lib/booking/rules.ts` is nu een vaste waarde in de code. Maak er een instelling per project van, zodat test en echt uit dezelfde code komen. Een echte build blijft geweigerd met testbetalingen of een nagemaakte agenda.
- [ ] Tweede project in `wrangler.jsonc`, met eigen boekserver en eigen domein, zonder `workers.dev`-adres. Zo is de site maar op één plek te vinden.
- [ ] Doorsturen: `www` naar het adres zonder `www`, en `/policy/`, `/faq/`, `/booking/`, `/customer-cabinet/` en `/link-in-bio/` naar de nieuwe pagina's.
- [ ] Rem op iemand die expres veel tijden vastzet zonder te betalen.
- [ ] Een plek om foutmeldingen terug te lezen (logs van Cloudflare), zonder klantgegevens.
- [ ] De rest van stap E: [prompts/17-setmore-afronden.md](prompts/17-setmore-afronden.md).

**Gebruiker en Emily**
- [ ] Stripe: account goedgekeurd voor echte betalingen, iDEAL aan, domein aangemeld voor Apple Pay, en nakijken wat de overgang naar Wero vraagt.
- [ ] Echte sleutels en een eigen webhook voor `https://lashymeow.com/api/stripe/`, als *Secret* in het nieuwe project. Nooit in het testproject.
- [ ] Nieuwe Setmore-sleutel, oude ingetrokken. Alleen in het nieuwe project, samen met `CALENDAR=setmore` (bij de server én bij het bouwen) en `SITE_LIVE=true` (bij het bouwen).
- [ ] Alles uit [open-vragen.md](open-vragen.md) wat de tekst of de regels raakt. Er staan geen stippellijnen meer op de site.
- [ ] Staat de oude WordPress-site nog bij Hostinger? Dan een reservekopie maken.

**Testen**
- [ ] Echte iPhone en Android, vooral in de browser van Instagram: taal, boeken, iDEAL, Apple Pay, WhatsApp.
- [ ] Snelheid en toegankelijkheid in NL en EN.

## D. De dag zelf
Kies een rustig moment waarop Emily bereikbaar is.
1. [ ] Nieuw project bouwen en nakijken.
2. [ ] Oude DNS-regels van de website weghalen en het domein aan het nieuwe project koppelen. Cloudflare maakt het certificaat.
3. [ ] Alle pagina's, doorstuuradressen en `robots.txt` controleren, en of Google de site mag opnemen.
4. [ ] **Eén echte boeking van €20** doen: staat hij in Emily's agenda, kwam de bevestiging aan, en is de webhook 200? Daarna terugbetalen en opruimen.
5. [ ] De losse Setmore-pagina dicht, of nergens meer gelinkt. Anders komen er boekingen via twee wegen binnen.
6. [ ] Link in de Instagram-bio en het Google Bedrijfsprofiel aanpassen, en Search Console instellen.

**Gaat het mis?** Ontkoppel het domein van het nieuwe project en laat klanten via Setmore of WhatsApp boeken. Laat de losse Setmore-pagina daarom open tot de echte boeking van stap 4 gelukt is.

## E. Daarna
- [ ] Eerste week dagelijks kijken: klopt elke betaling in Stripe met een afspraak in Setmore?
- [ ] WordPress en het hostingpakket: automatische verlenging uit. Opzeggen hoeft niet meteen, want het is voor een paar jaar vooruit betaald. **Zeg het domein zelf nooit op.**
- [ ] Automatische verlenging van het **domein** aan laten staan.
- [ ] Handleiding voor Emily (stap 9).

## Kosten
| Wat | Kosten |
|---|---|
| Cloudflare: site, boekserver, DNS, mail doorsturen, melding aan Emily | €0 binnen het gratis pakket (100.000 serververzoeken per dag) |
| Domein | De jaarlijkse verlenging bij Hostinger |
| Stripe | Een bedrag per betaling |
| Setmore Pro | Haar abonnement |

Opgezocht op 1-1-2027 via zoekresultaten: [prijzen](https://developers.cloudflare.com/workers/platform/pricing/), [eigen domein](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/),
[nameservers](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/), [mailen vanaf de server](https://developers.cloudflare.com/email-routing/email-workers/send-email-workers/). Kijk ze opnieuw na vlak voor we dit inrichten.
