# Setmore: onderzoek integraties (12-12-2026)

> **Bijgewerkt 29-12-2026:** de aanbetaling loopt niet via Setmore maar via ons eigen boekscherm met Stripe en iDEAL, gekoppeld met de Setmore API.
> Dat plan en wat de API kan staan in [booking-plan.md](booking-plan.md) en gaan voor op wat hieronder over Stripe, deposits en de API staat.

**Besloten:** Setmore Pro (komt binnenkort), aanbetaling via **Stripe**, Setmore leidend voor prijzen,
boekingsflow in het Nederlands. Setmore kan het adres niet alleen in de bevestiging tonen: zij stuurt het zelf.

**Te doen zodra Pro actief is:** Stripe koppelen + deposit €20 instellen; API verifiëren (zie onder);
formaat boekingslink per dienst uitzoeken; booking form met akkoord op policy; Setmore-branding uit;
boekingspagina in de nieuwe huisstijl (nu donker/zwart).

## Pro vs Free
- **Pro:** ca. $5/gebruiker/maand jaarlijks, $12 maandelijks. 30 dagen proberen.
- **Alleen in Pro, relevant voor haar:**
  - **Aanbetalingen (deposits)** via Stripe/Square/PayPal: vervangt het handmatige "€20 via WhatsApp".
  - **SMS-herinneringen** (500/maand) en 2 herinneringen in plaats van 1: minder no-shows.
  - **Booking forms**: vragen stellen bij boeken (bijv. "eerste keer?", "allergieën?", akkoord met policy).
  - **Setmore-branding verwijderen**.
  - **Google review requests** na een afspraak.
  - **Klanten blokkeren**.
  - **2-weg Google Calendar sync**.
  - **API-toegang**: belangrijk voor prijzen-synchronisatie, zie hieronder.
- Ook gratis: Instagram/Facebook "Book now"-knop, Reserve with Google, websitewidget, Google Analytics.

## Boeken op de eigen website
| Optie | Hoe | Beoordeling |
|---|---|---|
| Link / eigen knop | Gewone link naar `https://lashymeow.setmore.com/` | Simpel, werkt altijd goed op mobiel. Geen Setmore-script nodig |
| Link per dienst | `/book?step=time-slot&products=<dienst-id>&type=service&staff=<id>&staffSelected=true` | **Getest 20-12-2026, werkt ook zonder Pro:** opent direct de agenda met de dienst gekozen. Niet gedocumenteerd door Setmore, dus testen voor livegang. Id's in `wireframes/inhoud.js` |
| **Iframe (gekozen 28-12-2026)** | `<iframe src="<booking url>" allow="web-share; payment">` op een eigen pagina | Boeken zonder de site te verlaten. Getest op 375 en 320px in Chromium tot en met het kiezen van een tijd. Zie hieronder |
| Widget (popup / zwevende knop) | Code via Integrations > Booking Widget | Laadt een extern script. Nog te beoordelen |

**Getest op de boekpagina (28-12-2026), zonder echt te boeken:**
- Na het kiezen van een tijd vraagt Setmore om in te loggen (Google, Facebook, e-mail) of een profiel te maken. Volgens Setmore uit te zetten via Settings > Booking Page > Booking Policies (of Booking Preferences) > Booking Flow > 'Customer login'. Op 31-12-2026 door Emily uitgezet.
- Setmore toont een eigen cookiemelding in de agenda. De teksten waren in het Engels.
- De agenda was licht of donker, afhankelijk van de pagina eromheen.
- **Nog niet getest:** echte iPhone en Android, de browser van Instagram, inloggen in de agenda, en de aanbetaling (iDEAL via Stripe).

**Taal:** de Setmore-boekingspagina ondersteunt Nederlands, maar dat is een instelling voor het hele account
(Settings > Booking preferences > Customization > Preferred language). Geen URL-parameter gevonden om per
bezoeker te wisselen. Gevolg: de boekingsflow zelf is in één taal, ook als de site in het Engels staat.

## Socials
- **Instagram "Book now"-knop** op het profiel: vereist een zakelijk Instagram-profiel gekoppeld aan een Facebookpagina.
- **Reserve with Google**: "Online boeken"-knop op haar Google Bedrijfsprofiel. Interessant voor vindbaarheid ("wimpers Tilburg").

## API (Pro): prijzen op één plek beheren
Setmore biedt API-toegang op Pro (met access tokens). Voor zover bekend heeft de Setmore REST API een
services-endpoint met naam, duur en prijs per dienst. **Nog niet geverifieerd**: de developer docs waren
niet bereikbaar tijdens het onderzoek. Te checken zodra Pro actief is:
- Endpoint voor diensten en welke velden (prijs, duur, omschrijving, categorie, boekingslink).
- Hoe je een token aanmaakt (Settings > Integrations > API?) en hoe lang die geldig is.
- Rate limits.

Als dit werkt kan de site de prijzen bij het bouwen uit Setmore halen (en bijv. elke nacht opnieuw
bouwen). Dan past ze prijzen alleen in Setmore aan en is de website vanzelf bijgewerkt.

## Bronnen
- https://www.setmore.com/pricing
- https://www.setmore.com/features/website-widgets
- https://support.setmore.com/en/articles/490991-embed-your-booking-page-on-your-website
- https://support.setmore.com/en/articles/491016-add-the-book-now-button-to-your-website
- https://support.setmore.com/en/articles/2094592-book-appointments-from-instagram
- https://support.setmore.com/en/articles/13452950-choose-your-booking-page-language
- https://www.setmore.com/integrations/reserve-with-google
