# Techniek (stap 6, 23-12-2026)

De site is een **statische site**: bij elke wijziging worden kant-en-klare pagina's gebouwd, en de hosting geeft alleen bestanden door.
Geen inlog op de site zelf, geen cookies en geen verzoeken naar andere diensten, behalve Stripe bij de betaalstap en het tellen van bezoekers als dat aan staat.
**Voor het boeken** hoort er een kleine server bij op `/api/`. Die draait ook op Cloudflare, zie [booking-plan.md](booking-plan.md).

## Keuzes
| Onderdeel | Keuze | Waarom | Kosten |
|---|---|---|---|
| Framework | **Astro 7** | Snel op de telefoon, alle tekst in de HTML, draait op elke hosting | €0 |
| Hosting, test en echt | **Cloudflare Workers** (bestanden en boekserver) | 3.000 bouwminuten per maand gratis en werkt met een privé-repo. Vercel gratis is alleen voor niet-commercieel gebruik en blokkeert bij een privé-repo wijzigingen van anderen dan de eigenaar. Netlify gratis is na ongeveer 20 keer live zetten per maand op | €0 |
| Domein | **lashymeow.com**, geregistreerd bij Hostinger (van Emily) | Is al van haar. Wijst straks naar Cloudflare, zie [launch.md](launch.md) | De jaarlijkse verlenging |
| Prijzen aanpassen | **Pages CMS** (app.pagescms.org), gratis versie | Emily logt in met haar e-mail, zonder GitHub-account, en vult een formulier in | €0 |

Prijzen en limieten zijn op 23-12-2026 opgezocht via zoekresultaten, vooral uit de documentatie van de aanbieders zelf. Niet officieel bevestigd: dat Cloudflare gratis
zakelijk gebruik toestaat (geen verbod gevonden). **Nakijken vóór livegang**, want de echte site komt er ook.

## Waar staat wat
| Map of bestand | Inhoud |
|---|---|
| `src/data/services.json` | **Het enige bestand met prijzen, duur en Setmore-id's.** Titels en "vanaf €45" worden hieruit berekend |
| `src/data/business.json` | Telefoon, e-mail, KvK-nummer, socials, Setmore-adres, openingstijden, aanbetaling (`deposit`), regels voor boeken (`booking`: hoe kort van tevoren, hoe ver vooruit, hoe lang een tijd vaststaat) |
| `src/i18n/nl/`, `src/i18n/en/` | Alle teksten per taal: `common` (menu, knoppen, dagen), `home`, `prices`, `contact`, `privacy`, `info` (policy en vragen), `sets` (uitleg per set) |
| `src/assets/sets/<id>.jpg` | Eén foto per set. Kleinere versies worden bij het bouwen gemaakt. Originelen: `docs/fotos/emily/` |
| `src/data/results.json`, `src/assets/results/` | De slider "Recente resultaten". Wordt gevuld door `tools/instagram.mjs`, niet met de hand aanpassen |
| `src/styles/tokens.css` | Kleuren en afstanden (`--lucht`, `--blok`, `--kop`). Letters staan in `astro.config.mjs` |
| `src/styles/` | `base.css`, `frame.css` (gedeeld: header, menu, footer, boekknop, uitlegvenster, prijsregels, rijen die openklappen), en `home.css`, `prices.css`, `info.css`, `contact.css` per pagina. `place.css` hoort bij `Place.astro` (kaart en openingstijden, op home en contact) |
| `src/layouts/Base.astro` | Het geraamte van elke pagina |
| `src/lib/routes.ts` | Pagina's en adressen. `ready: false` = staat in het menu, maar geeft alleen een korte melding |
| `src/lib/haze.ts` | De waas achter de glasrand van de kaarten en het venster, bij het bouwen gemaakt uit de foto van de set |
| `src/scripts/` | `strip.js` (kaartenstrook), `glass.js` (glazen boekknop), `frame.js` (menu, taal, meldingen), `home.js` (uitleg per set, katten), `open.js` (rijen op Prijzen en Info), `pick.js` (boekknop volgt de gekozen set), `booking.ts` (boekpagina) |
| `.pages.yml` | Het prijsformulier voor Emily |
| `server/` | De boekserver met zijn tests, zie [booking-plan.md](booking-plan.md) |
| `wrangler.jsonc`, `public/_headers` | Voor Cloudflare: de bestanden, de boekserver en een testadres per branch |

**Tekens in de teksten:** `\n` is een nieuwe regel, `{price}` wordt ingevuld, `[[tekst]]` krijgt een stippellijn (Emily moet het nog controleren) en
`{{tekst}}` een vak met stippelrand (Emily moet het nog aanleveren).

**Taal:** `/` stuurt door naar `/en/` als de telefoon op Engels staat, anders naar `/nl/`. Wie zelf NL of EN kiest, komt daar voortaan terecht.
Alle pagina's bestaan in beide talen. Een nieuwe pagina zonder Engelse tekst (`null` in `src/i18n/index.ts`) toont "English is coming".

**Linken naar één onderwerp:** elke rij heeft een eigen adres en klapt dan vanzelf open, bijvoorbeeld `/nl/info/#aftercare`, `/nl/info/#te-laat` of `/nl/prijzen/#wet`.
In het Engels heten de onderwerpen anders, bijvoorbeeld `/en/info/#late` (de `id` in `src/i18n/en/info.json`).

**Boekpagina:** `/nl/boeken/` toont de agenda met tijden waarop elke behandeling past, en met een keuze in het adres de tijden voor die behandeling: `/nl/boeken/#wet` (nieuwe set), `/nl/boeken/#wet-refill` (bijvullen; zonder datum van de vorige afspraak vraagt de site die eerst) of `/nl/boeken/#consult`. Met een extra erbij: `/nl/boeken/#wet+wispy`.
Handig om te delen op Instagram. De lijst met behandelingen volgt uit `services.json`, de stappen erna komen uit `src/scripts/booking.ts`.
**De agenda is nog nagemaakt en betalen gaat in de testmodus van Stripe**, zie [booking-plan.md](booking-plan.md). Link in code altijd met `bookPage()` uit `src/lib/services.ts`.

**Nieuwe pagina:** zet de tekst in `src/i18n/nl/<pagina>.json` en voeg hem toe in `src/i18n/index.ts`. Maak de pagina meteen voor beide talen, op de adressen uit
`src/lib/routes.ts`; zonder Engelse tekst toont de Engelse versie `Soon.astro`, zoals in `src/pages/[lang]/[info].astro`. Zet de pagina daarna op `ready: true`: de links in
menu, home en taalwissel gaan dan vanzelf werken.

## Beweging
De regels staan in `CLAUDE.md`. Alles is CSS en gewone JavaScript, zonder pakketten.
| Bestand | Wat |
|---|---|
| `src/styles/motion.css` | Tikken, openen en sluiten, het menu, paginaovergangen, de kat in het logo, het aaien |
| `src/scripts/arrive.js` | In de head: hoe een pagina binnenkomt (vanuit het menu, andere taal, verder of terug) |
| `src/scripts/place.js` | Aan het eind van de pagina: na een taalwissel terug naar dezelfde plek. `frame.js` onthoudt die. Werkt omdat beide talen dezelfde blokken in dezelfde volgorde hebben |
| `src/scripts/sheet.js` | Het venster met prijs en uitleg: de foto uit de kaart, de sets naast elkaar, en het vegen. De roze knop hoort er niet bij: `dock.js` legt hem in `.sh-plek` (`boek.dock.sheet(set)`) en brengt hem terug |
| `src/scripts/cats.js`, `leave.js` | De katten op elke pagina, en zacht sluiten |

**Het menu is één vlak** (`Menu.astro`, `frame.js`, `arrive.js`). Het valt van boven over de pagina en gaat met het kruisje weer omhoog. Kies je een pagina, dan begint de nieuwe pagina onder hetzelfde vlak
(class `lid-op` op `<html>`) en zakt het daar verder naar beneden, het scherm uit. Het is geen view transition. Daarom staat het menu vooraan in de `<body>`. De roze knop gaat mee: `dock.js` zet hem in `.menu-plek`, boven het vlak, en brengt hem bij het sluiten terug naar zijn plek. Pas als hij daar is, gaat hij weer de pagina in. `frame.js` stuurt dat aan met `boek.dock.menu(open)`. `.menu-plek` is zo breed als het woord erin en ligt met `calc()` net onder de lijst; de knop houdt zijn volle breedte en wordt smaller getekend (`--smal`). Achter het licht krijgt het glas de vorm van het woord: `glass.js` maakt daar één keer een plaatje van (afstand tot de rand en helling) uit het woord en lettertype van `.menu-plek>b`. Zonder WebGL blijft het de pil met tekst. Op de boekpagina zweeft geen knop: daar hoort hij bij het vlak zelf en sluit hij het menu.

**Naar de boekpagina** (`frame.js`, `arrive.js`, `motion.css`). Een tik op een roze knop naar de boekpagina legt een roze vlak (`.vloed`, een popover, dus ook boven een open venster) op de knop, dat met `clip-path` groeit in `--vloed`. Daarna gaat de browser door, en begint de boekpagina onder hetzelfde roze (class `roze-op`), dat op de manier van het menu wegvalt. Gemeten: 60fps. Vanaf het moment dat je vinger de knop raakt, haalt `<link rel="prefetch">` de pagina alvast op (niet in elke browser). Bij "minder beweging" of zonder popover is het een gewone link.

De kaarten in de hero schuiven één ronde vanzelf door; dat staat onderaan `strip.js`, met de tijd per kaart (3500 ms).

**De boekknop verhuist** (`dock.js`, `glass.js`, `frame.css`). Er is op elke pagina één knop, `#boek`. Hij zweeft onderaan tot er een boekknop in de pagina langskomt, gaat daarop liggen en scrolt mee. Op de home begint hij in drieën onder de kaarten.
- **Nieuwe boekknop in een pagina:** gebruik `<Berth href={...}>tekst</Berth>`, of `<Berth act="...">` voor een knop met een eigen actie (de katten). Meer is niet nodig. Dat is een gewone link; het glas komt er vanzelf op liggen. De link zelf blijft werken voor tikken, toetsenbord en voorleessoftware.
- `dock.js` verplaatst het element zelf en laat het van de oude naar de nieuwe plek glijden (`--reis`). `--deel` is 1 in drieën en 0 heel, `--naam` is 1 als hij de tekst van een andere knop toont. Woorden en glas volgen die getallen.
- Wisselt de tekst, dan veegt er een lichtband over het glas (`--glans`), met de oude woorden ervoor en de nieuwe erachter. Het licht zit in `glass.js`, het masker op de woorden in `frame.css`; beide hellen even schuin.
- Wanneer hij loslaat staat bovenin `dock.js` (`CARDS` en `OTHERS`, nu halverwege het scherm). In een rij die openklapt komt hij pas als die rij open is, dan ook als de knop hoger staat.
- Is het glas weer weg, dan blijft er niets staan. Alleen een knop die nog op het glas wacht, omdat dat op een andere knop ligt, heeft een dunne omranding (`--rand`).
- Een smallere plek, zoals het kattenvak, mag ook: het glas wordt daar vanzelf smaller (`--smal`).

De drie scrollmomenten staan onderaan `home.css`. **Let op:** schrijf daar `animation-name`, `animation-duration` enzovoort los uit. Met de korte `animation` ernaast maakt de build er een regel van die geen browser begrijpt.
In `sessionStorage` staan alleen `komst`, `plek`, `katten` en `wakker`, geen gegevens van klanten.

## Lokaal draaien
Nodig: Node 22.23.4 of hoger.
```bash
npm install
```
```bash
npm run dev
```
De site staat dan op http://localhost:4321/ en de boekserver op poort 8787. Alles blijft op je eigen computer; de nagemaakte agenda staat in `.wrangler/` (weggooien = opnieuw beginnen).
**Testsleutels van Stripe** staan in `.dev.vars` in de root (genegeerd door git). Zonder dat bestand werkt alles behalve een tijd vastzetten. Alleen testsleutels; andere worden geweigerd.
```
STRIPE_SECRET_KEY=rk_test_...        # beperkte sleutel, alleen PaymentIntents op Write
STRIPE_PUBLISHABLE_KEY=pk_test_...   # niet geheim, komt in de browser
STRIPE_WEBHOOK_SECRET=whsec_...      # lokaal: iets willekeurigs, Stripe kan je computer niet bereiken
```
Lokaal komt er dus geen melding van Stripe binnen. Dat geeft niet: zodra de klant terug is, vraagt de server het zelf na.

Controleren voor je iets vastlegt: `npm run check` (fouten in code en teksten), `npm run test` (de boekserver) en `npm run build`.

Precies zoals op Cloudflare, dus gebouwd en met de server op één adres (http://localhost:8787/):
```bash
npm run preview
```

**Met Emily's echte agenda:** `npm run dev:setmore`. Een boeking komt dan **echt** in haar agenda, alleen het betalen is een test. Spreek dat eerst met haar af en ruim testafspraken op.
Nodig in `.dev.vars`: `SETMORE_REFRESH_TOKEN`. De gewone `npm run dev` gebruikt altijd de nagemaakte agenda.

**Adressen van de server** eindigen op een `/`, anders houdt Astro ze lokaal tegen.

## Testadres op Cloudflare
Eenmalig, door de gebruiker. De site moet eerst op `main` staan.
1. Maak een gratis account op https://dash.cloudflare.com/ en ga naar **Workers & Pages**.
2. **Create application**, en bij **Import a repository** op **Get started**.
3. Koppel GitHub, geef alleen toegang tot `lashymeow` en kies die repo.
4. Projectnaam: `lashymeow` (moet precies zo, anders mislukt het bouwen). Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
5. **Save and Deploy**. Het adres wordt `https://lashymeow.<jouw-naam>.workers.dev`.

Daarna wordt elke wijziging op `main` vanzelf geplaatst. Met *builds for non-production branches* aan krijgt elke andere branch een eigen voorbeeldadres.

**Bezoekers tellen (cookieloos, nog uit):** ga in Cloudflare naar **Web Analytics**, voeg de site toe en kies de handmatige installatie met een JS-snippet. Kopieer daaruit
alleen de waarde van `token` en zet die als bouwvariabele `CF_BEACON` bij het project (Settings > Build > Variables). Bij de volgende build staat de teller aan, en de
privacyverklaring noemt hem dan vanzelf.

**Vindbaarheid:** `src/lib/schema.ts` (bedrijfsgegevens voor Google), `sitemap.xml` en `robots.txt` (in `src/pages/`) volgen vanzelf uit de databestanden. Pagina's zonder vertaling
staan niet in de sitemap. Deelafbeeldingen: pas `tools/og.html` aan en draai `node tools/og.mjs "<pad naar Chrome>"`. De kaart: `tools/map.py`. Dat maakt ze voor beide talen.

**Niet in Google:** elke build heeft `noindex`, behalve als `SITE_LIVE=true` is ingesteld op de plek waar gebouwd wordt. Zet die variabele nooit op het testadres.

**Stripe op het testadres** (stap 1 en 2 gedaan op 1-1-2027, stap 3 nog niet):
1. Stripe, in de testomgeving: **Workbench > Webhooks > Create an event destination**, adres `https://lashymeow.djamielsaou.workers.dev/api/stripe/` (met de `/` aan het eind). Formaat **Snapshot** (niet Thin, daar werkt onze server niet mee), versie `2026-12-16.endive`. Kies `payment_intent.succeeded`, `payment_intent.processing`, `payment_intent.payment_failed` en `payment_intent.canceled`.
2. Cloudflare: bij het project **Settings > Variables and Secrets**, zet de drie namen hierboven erin als *Secret*. De `whsec_` is die van stap 1.
   De drie moeten bij hetzelfde Stripe-account en dezelfde testomgeving horen.
3. Voor Apple Pay: meld het testadres aan bij Stripe onder **Settings > Payment method domains**.

**De boekserver online:** een push naar `main` zet hem mee op het testadres. Online gecontroleerd op 29-12-2026, ook dat de timer onbetaalde tijden vrijgeeft. Een andere branch krijgt een eigen adres met een eigen, lege agenda (`previews` in `wrangler.jsonc`),
maar tot livegang werken we zonder branches. De boekserver stuurt alleen een bedrag en boekingsnummer naar Stripe, en bewaart wel wat testers invullen zolang hun boeking loopt.

## Prijzen aanpassen met Pages CMS
Eenmalig, door de gebruiker, als de site op `main` staat:
1. Log in op https://app.pagescms.org/ met GitHub en geef alleen toegang tot `lashymeow`.
2. Open de repo en kijk of **Prijzen en tijden** links staat.
3. Ga naar **Collaborators**, kies **Invite collaborator** en vul Emily's e-mailadres in.

Emily past een prijs of tijd aan en kiest **Save**. De site bouwt opnieuw en is na een paar minuten bijgewerkt. **Ze moet dezelfde wijziging ook in Setmore doen**;
dat staat boven het formulier. Namen en boeklinks kan ze niet wijzigen. Een lege of onmogelijke waarde (boven €250) weigert het formulier, en ook de build: dan blijft
de vorige versie online.

**Later, met de Setmore API:** die vult dan hetzelfde `services.json` en het formulier vervalt. Stopt Pages CMS ooit, dan staan de prijzen nog gewoon in de repo.

## Resultaten uit Instagram
`npm run instagram` haalt de nieuwste posts met **#bookwithsetmore** op (hoogstens 10) en slaat de foto's op in de repo. De eerste regel van het bijschrift wordt de naam onder de foto.
Haalt Emily de hashtag of de post weg, dan verdwijnt de foto van de site (in de geschiedenis van de repo blijft hij staan). Mislukt het ophalen, dan blijven de vorige foto's staan.
`.github/workflows/instagram.yml` doet dit elke ochtend en legt wijzigingen vast op `main`, waarna Cloudflare opnieuw bouwt. Zonder sleutel doet hij niets.

**Eenmalig koppelen** (nog niet gedaan; het script is alleen getest met nagemaakte antwoorden):
1. Emily koppelt haar zakelijke Instagram aan een Facebookpagina (Instagram > Profiel bewerken > Pagina).
2. Maak op https://developers.facebook.com/ een app aan, met het account dat die pagina beheert. Een controle door Meta is niet nodig voor je eigen account.
3. Vraag in de Graph API Explorer een sleutel aan met `instagram_basic`, `pages_show_list` en `pages_read_engagement`, en verleng die in de Access Token Debugger.
4. Vraag met die verlengde sleutel `me/accounts` op. De `access_token` van de pagina is de sleutel die we nodig hebben.
5. Zet hem in GitHub bij **Settings > Secrets and variables > Actions** als `INSTAGRAM_TOKEN`, en start de workflow **Instagram** een keer met de hand. Lokaal: in `.env`. Nooit in de repo of in een chat.

**Op Cloudflare** is niets extra's nodig: elke wijziging op `main` wordt vanzelf geplaatst, ook die van deze workflow.

## Live op Cloudflare (stap 8, nog niet ingericht)
De hele site komt op Cloudflare, het domein blijft bij Hostinger (besloten op 1-1-2027). Plan en checklist: [launch.md](launch.md).

## Gecontroleerd op 23-12-2026
- Prototype en site naast elkaar op 375, 320 en 430px, plus uitlegvenster, menu en katten: alle secties op dezelfde plek en even hoog. Nergens wijkt meer dan
  0,5% van de pixels zichtbaar af, en dat verschil zit in de foto's (nu uit de originelen gemaakt).
- Alle prijzen, tijden en boeklinks gelijk aan het prototype en `business-info.md`.
- Eerste keer laden op een telefoon met een scherp scherm: ongeveer 740 KB, waarvan 580 KB foto's.
- **Nog niet:** een echte iPhone en Android, en de browser in Instagram. Alles hierboven is getest in Chromium.
