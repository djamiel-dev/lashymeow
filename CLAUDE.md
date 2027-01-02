# lashymeow website

Website voor **lashymeow**, een wimperstylist (lash extensions) aan huis in Tilburg. Nu vindbaar via
Instagram (@lashymeow) en boekbaar via Setmore. De website moet haar vindbaar maken en twijfelende
Instagram-bezoekers overtuigen met info, prijzen, foto's en een makkelijke boekknop.

## Huidige fase: verbeteren (sinds 28-12-2026)
De site is gebouwd, maar gaat nog **niet live**. De gebruiker verbetert hem eerst verder en zegt zelf wanneer we live gaan.
Begin tot die tijd niet aan stap 8 (testen en live) en stel dat niet voor als volgende stap. Zie stap 7e in de roadmap.

**Het testadres** loopt sinds 1-1-2027 gelijk met `main`, op verzoek van de gebruiker. Pushen zet alles daar meteen op: vraag het eerst.
De testsleutels van Stripe staan daar sinds 1-1-2027: een hele boeking met testbetaling werkt. Zie "Stripe op het testadres" in [docs/tech.md](docs/tech.md).
De agenda is daar nagemaakt. Zet er nooit `CALENDAR=setmore` aan. Alle open vragen staan in [docs/open-vragen.md](docs/open-vragen.md).

## Werkwijze
- We bouwen stap voor stap, verspreid over meerdere chats. **Lees bij de start van elke chat eerst:**
  1. [docs/concept.md](docs/concept.md): wat we bouwen en waarom
  2. [docs/decisions.md](docs/decisions.md): wat al besloten is (niet opnieuw bediscussiëren)
  3. [docs/roadmap.md](docs/roadmap.md): waar we staan en wat de volgende stap is
- Werk de docs bij zodra er iets besloten of afgerond is. Beslissingen in `decisions.md`, voortgang in `roadmap.md`.
- Startprompts per stap/chat staan in `docs/prompts/` (genummerd). Schrijf aan het eind van een stap de prompt voor de volgende.
- Communicatie met de gebruiker in het Nederlands. Code en commit messages in het Engels.

## Harde eisen
- **Mobile first.** De meeste bezoekers komen via Instagram op de telefoon. Ontwerp en test eerst op ~375px.
- **Tweetalig NL/EN**, met een taalwissel die altijd zichtbaar en met één tik bereikbaar is.
- **Setmore (Pro) is de agenda.** We bouwen een eigen boekscherm met iDEAL via Stripe ervoor: [docs/booking-plan.md](docs/booking-plan.md). Achtergrond: [docs/setmore.md](docs/setmore.md).
- **Prijzen moeten makkelijk te onderhouden zijn** door de eigenaar zelf, zonder code, en mogen niet uit de pas lopen met Setmore.
- **Locatie vindbaar** op de site.

## De site
- Astro, in de root van de repo. Uitleg, mappen, lokaal draaien en live zetten: [docs/tech.md](docs/tech.md).
- `npm run dev` (lokaal), `npm run check`, `npm run test` en `npm run build` (alle drie voor elke commit).
- Prijzen en duur alleen in `src/data/services.json`, teksten alleen in `src/i18n/`, kleuren en afstanden alleen in `src/styles/tokens.css`.
- Alle tekst staat in de HTML, ook wat achter een tik zit. Geen verzoeken naar andere diensten zonder overleg.

## Design en beweging
- Sfeer: warm, persoonlijk, speels. Elke beweging heeft een reden: antwoord op een tik, laten zien waar iets vandaan komt, of de katten.
- Geen standaardeffecten: geen infadende secties, zwevende vormen, kleurverlopen als versiering of scroll-kaping.
- Hooguit drie scrollmomenten op de home (die zijn er nu: knipoog, consultfoto's, reviews), geen op de andere pagina's.
- Eerst CSS en browsertechniek. Geen GSAP, Lenis of `ClientRouter` zonder overleg.
- Animeer `transform`, `translate`, `rotate`, `scale` en `opacity`. Iets anders alleen als het gemeten 60fps haalt.
- Geen `filter: blur()` op iets dat beweegt of in de kaarten van de hero: daardoor liep het geheugen op iPhones vol en sloot de pagina. Maak de waas bij het bouwen (`src/lib/haze.ts`).
- Duur en curve uit `tokens.css` (`--tik`, `--wissel`, `--venster`, `--zacht`, voor de boekknop die verhuist `--reis` en `--glans`, voor de boekknop die het scherm vult `--vloed`, en voor het menu `--lid` en `--lidslag`). Een veer alleen voor wat je kunt vastpakken.
- Alles is te onderbreken en volgt de vinger. Verticaal scrollen wint van een veeg, en elke veeg heeft ook een knop. Tikvlakken minstens 44px.
- Bij "minder beweging" werkt alles, zonder verplaatsing. Zonder ondersteuning zie je direct het eindbeeld.
- Niets beweegt eindeloos, behalve het licht in de boekknop. Beweging vertraagt het boeken nooit.
- Controleer op 390 en 320px, in NL en EN, in Chromium en WebKit. Uitleg: "Beweging" in [docs/tech.md](docs/tech.md).
- Test beweging voor elke push ook op de gebouwde versie (`npm run preview`), niet alleen met `npm run dev`: bouwen verkort `560ms` tot `.56s`. Lees tijden uit `tokens.css` in scripts altijd met `ms()` uit `src/scripts/time.js`.

## Bronnen
- Goedgekeurd ontwerp van de home (prototype, nu nagebouwd in `src/`): [docs/wireframes/](docs/wireframes/), originele foto's in `docs/fotos/emily/`
- Bedrijfsgegevens, diensten, prijzen, openingstijden: [docs/business-info.md](docs/business-info.md)
- Policy, aftercare, boekinstructie (moet volledig op de site): [docs/policy.md](docs/policy.md)
- Huidige stijl en brandingvoorstel: [docs/branding/README.md](docs/branding/README.md)
- Hosting en livegang (Cloudflare, domein bij Hostinger): [docs/launch.md](docs/launch.md)
- Setmore boekingspagina: https://lashymeow.setmore.com/
- Instagram: https://www.instagram.com/lashymeow/
