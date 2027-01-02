# Roadmap

Elke stap is een eigen chat met een startprompt in `docs/prompts/` (genummerd). Statussymbolen: ✅ af,
⬅️ volgende, ⏳ bezig, ⬜ nog niet begonnen.

## Overzicht

```
3 Onderzoek & inspiratie ✅
        ↓
4 Inhoud & wireframes ✅      (alleen de home in de nieuwe stijl)
        ↓
6 Techniek & home bouwen ⏳   (home is gebouwd; testadres nog koppelen)
        ↓
7 Bouwen ⏳                  (7a Prijzen, Bijvullen en Info ✅; 7b Engels ✅; 7c koppelingen en SEO ⏳; 7e verbeteren ⬅️ nu)
        ↓
8 Testen & live ⬜            (pas als de gebruiker het zegt)
        ↓
9 Overdracht & onderhoud

Los ernaast: 5 brand kit (logo, Canva, Setmore-stijl)
Doorlopend: eigenaar-spoor (foto's, logo, Setmore Pro, Google Bedrijfsprofiel, KvK, domein)
```

**Volgorde aangepast op 23-12-2026:** het visuele ontwerp is op de home al gedaan en het prototype is al HTML en CSS. Daarom
nu eerst de techniek, en de andere pagina's meteen in de echte site bouwen in plaats van eerst als prototype.

## Fase 0: Opzet ✅
- [x] Projectmap, contextbestanden (CLAUDE.md, docs/), git
- [x] Onderzoek Setmore (integraties, Pro, API) → `setmore.md`
- [x] Diensten, prijzen en tijden vastgelegd → `business-info.md`

## Fase 1: Concept & context ✅ (chat 1, 12-12-2026)
- [x] Doelen, doelgroep, sitestructuur, contact, locatie, taal → `concept.md`, `decisions.md`
- [x] Prijzen: Setmore leidend; eerst databestand, later Setmore API
- [x] Aanbetaling via Stripe in Setmore; Instagram zakelijk; feed filtert op #bookwithsetmore
- [x] Policy, aftercare en boekinstructie vastgelegd → `policy.md`
- [x] Huidige stijl geanalyseerd → `branding/README.md`

## Fase 2: Projectaanpak ✅ (chat 2, 12-12-2026)
- [x] Volgorde en indeling van de stappen, opleveringen, tools, open beslissingen → dit bestand
- [x] Werkwijze tussen chats vastgelegd (zie onderaan)
- [x] Startprompt stap 3 → `prompts/03-onderzoek-inspiratie.md`

---

## Stap 3: Onderzoek & inspiratie ✅ (chat 3, 12-12 t/m 20-12-2026)
**Doel:** leren van vergelijkbare sites (lash-/beautystylisten, vooral aan huis, vooral mobiel) en een
richting kiezen voor sfeer en layout.
- [x] Onderzoek 10 sites op 375px → [`research.md`](research.md) (incl. "doen / niet doen")
- [x] Moodboard 1 (afgewezen 20-12-2026: te veel rond de bestaande stijl, richtingen te gelijk):
  https://claude.ai/artifact/R18Ys2H1oW9Yo2ryEYnJGu (bron: `docs/moodboard/index.html`)
- [x] Moodboard 2, vier echt verschillende richtingen (Catalogus, Kersenrood, Close-up, Kleurblok), los van de
  huidige stijl: **https://claude.ai/artifact/6pBX2LpaSCki43qmTgDFLr** (bron: `docs/moodboard/v2.html`)
- [x] Moodboard 3, drie bewegende prototypes (Waaier, Lijn, Knipoog) op basis van feedback over Zachwyt en Lass:
  **https://claude.ai/artifact/Rt84BQhCNKmvuMxji7GhsR** (bron: `docs/moodboard/v3.html`)
- [x] Moodboard 4, op verzoek zonder animaties: tussen Catalogus, Close-up en Lass in, zwart-wit-grijs met één
  spaarzaam roze voor CTA's en accenten, foto's in kleur: **https://claude.ai/artifact/14JCahhAKtSSrXYfK4nQj4** (bron: `docs/moodboard/v4.html`)
- [x] Eerste keuze: moodboard 4, later vervangen door 6 (zie hieronder)
- [x] Moodboard 5 (20-12-2026): warme, persoonlijke versie van 4, want 4 voelde "net te hip" en te koud voor een
  afspraak in de woonkamer: **https://claude.ai/artifact/WqMNBWb1RFM2iqbKVZajJp** (bron: `docs/moodboard/v5.html`)
- [x] Moodboard 6: precies de opbouw van 4 met de kleuren en letters van 5:
  **https://claude.ai/artifact/Ar5JEyQPGkANJYJ8kHmYM2** (bron: `docs/moodboard/v6.html`)
- [x] Keuze: **moodboard 6** met Paytone One, logo voorlopig zonder kat → `decisions.md`. Teksten nog open (stap 4)
- [x] Startprompt stap 4 → `prompts/04-inhoud-wireframes.md`
- **Input:** concept, branding-README en `huidig/`-afbeeldingen, decisions.
- **Werk:** 10–15 voorbeelden op mobiel formaat. Zwaartepunt: **de beste voorbeelden ter wereld in een
  vergelijkbare context** (kleine, persoonlijke, visuele dienstverleners die via Instagram binnenkomen en
  extern boeken; ook buiten lash: nagels, brows, tattoo, barbers, boutique-studio's). Daarnaast een paar
  lokale lash-stylisten als nulmeting. Let op boeken, prijzen,
  policy/FAQ, galerij/feed, taalwissel, locatie zonder adres, sfeer. Wat werkt, waarom, wat nemen we over.
- **Oplevering:**
  - `docs/research.md`: per voorbeeld kort wat goed/slecht is + conclusies en "doen / niet doen" voor onze site.
  - Moodboard-artifact met **2–3 sfeerrichtingen** (elk: kleuren binnen crème/bruin/roze, letterparen,
    ruitpatroon-toepassing, layoutvoorbeelden). Nog geen definitieve keuze van details.
- **Van de eigenaar:** kiest (via de gebruiker) een richting of mix; eventueel eigen favoriete accounts/sites.
- **Afronden:** richting gekozen en in `decisions.md`; `research.md` af; startprompt stap 4.
- **Tools:** browser (Claude in Chrome, mobiel formaat) voor het onderzoek; artifact voor het moodboard
  (link op de telefoon te openen).

## Stap 4: Inhoud & wireframes ✅ (20 t/m 23-12-2026, alleen de home; de rest is verplaatst naar stap 7)
- [x] Ronde 1: Kiezer, Vraag maar, Lookbook (bron: `docs/wireframes/ronde-1/`). Vervangen: uitgegaan van manieren om info te tonen, niet van de bezoeker
- [x] Customer journey Instagram → site → Setmore, met drempels → [`customer-journey.md`](customer-journey.md)
- [x] Ronde 2, twee versies: Jouw set en Eerste keer (bron: `docs/wireframes/ronde-2/`)
- [x] Antwoorden van Emily verwerkt → `business-info.md`, `policy.md`, `decisions.md`
- [x] Ronde 3, één versie: **https://claude.ai/artifact/MUux8JSM7NDGCcAVe7NaQE** (bron: `docs/wireframes/ronde-3/`)
- [x] Voorstel URL's, SEO-titels en sectievolgorde → [`sitemap.md`](sitemap.md)
- [x] Knoptekst "Bekijk vrije tijden" staat in de home. Aparte pagina Bijvullen: ja (besloten 25-12-2026)
- [x] Feedback op ronde 3: inhoud klopt, maar te veel op één pagina, visueel te zwak, te weinig gevoel, menu onduidelijk
- [x] Ronde 4, vijf concepten voor de home (alleen home en menu): **https://claude.ai/artifact/UwcNzJ1ntmiesYozu33KXD** (bron: `docs/wireframes/ronde-4/`, prompt: [`prompts/04b-vijf-concepten.md`](prompts/04b-vijf-concepten.md))
  1. Al klaar (gemak): vergrendelscherm, meldingen, een dag die je verschuift
  2. Ogen dicht (rust): zes stories, het oog gaat langzaam open
  3. Kijk me aan (zelfvertrouwen): muur van acht ogen, de opening is de keuze
  4. Verliefd (verlangen): sets vegen tot je een match hebt
  5. Vanavond (voorpret): poster, kalender van 21 dagen, toegangskaartje. Voorkeur van Claude, met de ogenmuur uit 3 als manier om te kiezen
- [x] Feedback op ronde 4: te creatief en te ingewikkeld; terug naar een logische opbouw. Katten en het menu met grote woorden gaan mee
- [x] Ronde 5, één logische home in de stijl van moodboard 6, met een kaartenstrook van de acht sets als hero en per set prijs en uitleg: **https://claude.ai/artifact/Csh9dpJgaeddbT8RvG5y9R** (bron: `docs/wireframes/`)
- [x] Boekknop in ronde 5: zwevend stuk dieproze glas dat de achtergrond vervormt (`docs/wireframes/knop.js`: getekend met WebGL, met langzaam verschuivend licht, plus SVG-filter voor de vervorming). Nog testen op een echte iPhone en Android
- [x] Gekozen uit vijf glazen boekknoppen (bron: `docs/wireframes/knop-varianten.*`, https://claude.ai/artifact/7AFQaKLKPBsD3GZZJidy3D): **5 Melk**, daarna donkerder gemaakt met witte tekst, staat in ronde 5
- [x] Drie versies met meer glasdiepte (bron: `docs/wireframes/knop-diepte.*`, https://claude.ai/artifact/RPGjAUKXuWGvzQKrcZVTCL): **3 Lens** gekozen, zonder schaduw eronder, staat in ronde 5
- [x] Consultblok: verspreide foto's met de vraag op een roze kaart; staat in ronde 5 (eerdere richtingen: `docs/wireframes/consult.*`)
- [x] Feedback van de gebruiker op ronde 5 verwerkt (21 t/m 23-12-2026): hero, boekstappen, consult, introductie van Emily, katten. De teksten van de home zijn voor de gebruiker in lijn
- [ ] Emily leest de home na (niet blokkerend): vragen onder "Vragen aan Emily" in ronde 5, plus de vragen uit ronde 3 (krullen en lengtes, stijlen die ze niet doet, plek die vrijkomt)
- Vervallen: `prompts/04c-gekozen-concept.md` (Prijzen, Bijvullen en Info als prototype). Die pagina's worden in stap 7a meteen gebouwd

**Doel:** per pagina vastleggen wat er staat, in welke volgorde, met echte (concept)tekst. Content-first:
wireframes met echte tekst zijn veel beter te beoordelen dan met lorem ipsum.
- **Input:** research.md + gekozen richting, concept (sitestructuur), business-info, policy.
- **Werk:**
  - Sitemap en URL-structuur (`/nl/...`, `/en/...`), sectievolgorde van de home.
  - Concept-copy **NL** per sectie: intro/over mij, uitleg per stijl, hoe boeken werkt, FAQ, korte
    policy-samenvatting, footer (incl. juridische regels, zie open beslissingen). Basis: Setmore + policy.
  - SEO-basis: zoekwoorden ("wimperextensions Tilburg", "lash extensions Tilburg"), paginatitels en
    meta-omschrijvingen per pagina.
  - Klikbaar **lo-fi HTML-prototype** op 375px (grijs, geen huisstijl): Home, Stijlen & prijzen, Info &
    policy, met vaste boekknop, taalwissel, navigatie.
- **Oplevering:** `docs/content/` (één bestand per pagina, NL-copy + SEO-titels), `docs/sitemap.md`,
  wireframe-artifact (link in roadmap).
- **Van de eigenaar:** teksten nalezen (vooral "over mij" en uitleg per stijl), prototype op eigen telefoon
  doorklikken. Reviews: welke mogen op de site?
- **Afronden:** wireframes en NL-teksten akkoord (kleine tekstcorrecties mogen later); startprompts 5 en 6.
- **Tools:** artifact (HTML-prototype), markdown in de repo voor teksten.

## Stap 5: Visueel ontwerp & brand kit ⬜ (los, houdt de site niet op)
> De stijl van de site ligt vast in de home (`docs/wireframes/stijl.css`). Over: brand kit voor Canva en de Setmore-stijl. Losse mockups zijn niet meer nodig.
**Doel:** één consistente huisstijl voor site, Instagram en Setmore.
- **Input:** gekozen sfeerrichting, wireframes, branding-README, logo (origineel van eigenaar).
- **Werk:**
  - Exacte kleuren (met contrastcheck), lettertypes (Paytone One, Nunito Sans, Caveat; controleren en vastleggen),
    iconen, knoppen, kaarten, prijsrij, spacing.
  - **Logo-beeldmerk uitwerken:** nu alleen "LASHYMEOW" in Paytone One. Idee uit stap 3: een kat met dichte ogen
    en wimpers die op de letters zit. Varianten schetsen, ook klein (favicon, Instagram-profielfoto).
    ✅ Gekozen en ingebouwd (28-12-2026): nummer 2, "de m is de poes" → `docs/branding/logo/`. Alle tien: `docs/branding/logo-voorstellen/`, overzicht: https://claude.ai/artifact/8AW99WYZV8a9KoxnmqcETR
  - Hi-fi mockups op 375px van Home en Stijlen & prijzen (Info & policy volgt uit dezelfde onderdelen).
  - Brand kit voor Canva: kleurcodes, fonts, logo-varianten, patroon als PNG, plus voorbeeldtemplates
    (highlight-cover, prijslijst-story met link naar de site).
  - Setmore-instellingen: kleuren/logo voor de boekingspagina.
- **Oplevering:** `docs/design/` met `tokens.md` (kleuren, fonts, maten, de bron voor de CSS),
  `brand-kit.md` (instructie voor Canva/Setmore), assets (logo); stijlgids-artifact + hi-fi mockups.
- **Van de eigenaar:** logo-origineel, keuze/akkoord op stijl, brand kit in Canva zetten.
- **Afronden:** stijl akkoord, tokens vastgelegd in `decisions.md`.
- **Tools:** artifact (HTML stijlgids + mockups, dezelfde CSS-variabelen als de echte site); Canva-instructie in markdown.

## Stap 6: Techniek & home bouwen ⏳ (23-12-2026)
**Doel:** de home draait als echte site op een testadres. Startprompt: [`prompts/06-techniek-en-home.md`](prompts/06-techniek-en-home.md). Uitleg: [`tech.md`](tech.md).
- [x] Keuzes: Astro, Cloudflare als testadres (sinds 1-1-2027 ook voor de echte site), Pages CMS voor de prijzen → `decisions.md`
- [x] Project met `/nl/` en `/en/`, één databestand voor prijzen, teksten per taal, gedeelde basis
- [x] Home overgezet en met screenshots vergeleken met het prototype
- [x] Prijsformulier voor Emily (`.pages.yml`), gecontroleerd met de code van Pages CMS
- [x] Startprompt 7a → [`prompts/07-paginas.md`](prompts/07-paginas.md)
- [x] Repo op GitHub blijft openbaar (keuze gebruiker, 25-12-2026)
- [x] **Gebruiker:** Cloudflare koppelen, stappen in `tech.md`. Gekoppeld, builds slagen (25-12-2026). **Testadres:** https://lashymeow.djamielsaou.workers.dev/
- [ ] **Gebruiker:** Pages CMS koppelen en Emily uitnodigen, stappen in `tech.md`
- [ ] **Gebruiker:** home bekijken op een echte iPhone en Android, vooral de glazen boekknop, ook in de browser van Instagram

## Stap 7: Bouwen ⏳ (meerdere chats)
- **7a Pagina's** (startprompt: [`prompts/07-paginas.md`](prompts/07-paginas.md)): ✅ gebouwd op 25-12-2026.
  - [x] Prijzen: acht sets met foto en uitleg, extra's, aanbetaling
  - [x] Bijvullen: tabel met prijs en duur per week, elke prijs linkt direct naar Setmore
  - [x] Info: volledige policy in volgorde van de afspraak, plus vijf vragen
  - [x] Gecontroleerd op 375 en 320px in Chromium; alle interne links en Setmore-id's aanwezig, één bijvul-link op Setmore getest
  - [x] Emily heeft de site bekeken; feedback verwerkt op 28-12-2026, inclusief een contactpagina → `decisions.md`
  - [ ] **Emily:** klopt "mega classics (2D)" en "designsets" in haar introductie? Nog niet op gereageerd: de korte teksten bij de extra's
- **7b Engels** ✅ gebouwd op 28-12-2026 (startprompt: [`prompts/10-engels.md`](prompts/10-engels.md)).
  - [x] Alle zes pagina's in het Engels, met eigen deelafbeeldingen (`public/og/en-*.jpg`)
  - [x] Gecontroleerd in Chromium op 375 en 320px: niets valt buiten beeld, geen Nederlands meer (ook niet voor schermlezers), prijzen en boeklinks gelijk aan het Nederlands
  - [x] Taalwissel op elke pagina en de taalkeuze op `/` getest
  - [ ] **Emily:** de Engelse tekst nalezen. Verandert er iets in het Nederlands, pas dan ook het Engels aan
- **7d Boeken op de site** ⏳ (28-12-2026): boekpagina met de Setmore-agenda erin.
  - [x] Boekpagina in NL en EN, alle boekknoppen gaan erheen
  - [ ] **Gebruiker:** testen op een echte iPhone en Android en in de browser van Instagram, tot en met een proefboeking
  - [x] **Emily:** in Setmore verplicht inloggen uitgezet (31-12-2026)
  - [ ] **Emily:** in Setmore taal op Nederlands, lichte stijl
  - Aanbetaling met iDEAL gaat niet via deze agenda, maar via het eigen boekscherm (7f)
- **7f Eigen boekscherm met iDEAL** ⏳ (sinds 29-12-2026). Plan: [`booking-plan.md`](booking-plan.md). Vervangt 7d zodra het werkt.
  - [x] A. Boekscherm met nagemaakte agenda en betaling (29-12-2026). In Chromium doorlopen in NL en EN op 375 en 320px, met alle foutgevallen
  - [ ] **Gebruiker en Emily:** de flow op de telefoon doorlopen en de keuzes in `booking-plan.md` bevestigen
  - [x] B. Server met nagemaakte agenda en betaling (29-12-2026): 37 tests, en in Chromium doorlopen in NL en EN op 375 en 320px met de server lokaal aan. Staat sinds 29-12-2026 op het testadres
  - [x] C. Stripe met iDEAL en kaart in testmodus (29-12-2026): 54 tests, en in Chromium doorlopen met de echte testomgeving van Stripe, in NL en EN op 375 en 320px, met alle foutgevallen. Alleen lokaal, nog niet op het testadres
  - [ ] **Gebruiker:** de geheime testsleutels vervangen (stonden in een chat), webhook en sleutels instellen voor het testadres (stappen in `tech.md`), dan pushen
  - [ ] Apple Pay testen op een echte iPhone, zodra het testadres is aangemeld bij Stripe
  - [x] D. Policy, privacyverklaring en bevestiging aangepast, NL en EN (29-12-2026), en de extra fraudecontrole van Stripe uit, zodat er geen cookies zijn. Bekeken op 375 en 320px. Alleen lokaal
  - [ ] **Emily en een deskundige:** de teksten nakijken, lijst in `booking-plan.md` bij "De teksten (stap D)"
  - [ ] E. Setmore API: eerst de proef, dan aansluiten ⬅️ (vervolg: [`prompts/17-setmore-afronden.md`](prompts/17-setmore-afronden.md), vragen: [`open-vragen.md`](open-vragen.md)). API-toegang is er (31-12-2026). De sleutel staat lokaal; vervang hem vóór livegang (stond in een chat). Proef gedaan en aansluiting gebouwd (1-1-2027), standaard uit. Vrije tijden in de echte agenda gelijk aan haar Setmore-pagina. Eén hele testboeking met testkaart is gelukt. **Nog:** de melding aan Emily, en de teksten over de bevestiging
  - [ ] F. Testen op echte telefoons en overzetten
- **7c Koppelingen & SEO** ⏳ (startprompt: [`prompts/08-koppelingen-seo.md`](prompts/08-koppelingen-seo.md)), grotendeels gebouwd op 25-12-2026.
  - [x] Bedrijfsgegevens voor Google (BeautySalon, zonder straat), `sitemap.xml`, `robots.txt`
  - [x] Deelafbeelding per pagina (`public/og/`)
  - [x] Kaart van de omgeving op de home
  - [x] Privacyverklaring op `/nl/privacy/`, gelinkt in de footer. Concept van Claude, niet juridisch nagekeken
  - [ ] **Emily:** privacyverklaring nalezen en aanvullen: bewaartermijn, klopt de regel over foto's?
  - [ ] **Gebruiker:** code voor het meten van bezoekers aanmaken, stappen in `tech.md`
  - [x] Resultaten uit Instagram: ophalen en filteren op #bookwithsetmore gebouwd (28-12-2026), getest met nagemaakte antwoorden
  - [ ] **Gebruiker en Emily:** Instagram koppelen, stappen in `tech.md`. Daarna testen met het echte account
  - [ ] **Emily:** #bookwithsetmore onder de posts zetten die op de site mogen. Op 28-12-2026 hadden van de laatste 12 posts maar 2 die (14 november en 13 oktober)
  - [ ] Setmore API voor prijzen, pas als Pro actief is
- **7e Verbeteren** ⬅️ (sinds 28-12-2026): de site mooier, leuker en beter maken voordat hij live gaat. Loopt door tot de gebruiker zegt dat we live gaan.
  - Wat er verbeterd wordt, bepaalt de gebruiker per chat. Zet afgeronde verbeteringen hieronder en keuzes in `decisions.md`.
  - [x] Slider "Recente resultaten" op de home (28-12-2026). Nu gevuld met de twee recente posts die #bookwithsetmore hebben, met de hand opgehaald
  - [x] Boekknop altijd "Bekijk vrije tijden", en eerst de agenda, dan de behandeling (29-12-2026). 55 tests, en in Chromium doorlopen op 375px (NL) en bekeken op 320px (NL en EN)
  - [x] Beweging: tastbare knoppen, paginaovergangen, kaart wordt venster, levende katten en drie scrollmomenten (29-12-2026). Getest in Chromium en WebKit op 390 en 320px, niet op een echte telefoon
  - [x] Feedback van Emily (31-12-2026): WhatsApp bij het telefoonnummer, regels als venster over het boekscherm, privacylink daar weg, Boeken in het menu, extra's en foto's bij de behandelingen, tekstblok op de home weg. 56 tests, en doorlopen in Chromium en WebKit op 390 en 320px in NL en EN, niet op een echte telefoon
  - [x] UX-review met acht bezoekers, en de zeven dringendste punten opgelost (31-12-2026): [`ux-review.md`](ux-review.md). 57 tests, en doorlopen in Chromium en WebKit op 390, 375 en 320px in NL en EN, met testbetalingen, niet op een echte telefoon
  - [x] Knop "Boek een afspraak", en eerst kiezen wat je wilt, dan de tijd (01-01-2027). 57 tests, en doorlopen met testbetaling in Chromium en WebKit op 390, 375 en 320px in NL en EN, niet op een echte telefoon
  - [x] Tweede feedback van Emily (01-01-2027): pagina Bijvullen weg, Info opgedeeld, datum van de vorige afspraak bij bijvullen, geen dubbele boekknop, iconen op Contact, geen roze randen, teksten gelijkgetrokken. 79 tests, en doorlopen in Chromium en WebKit op 390 en 320px in NL en EN, niet op een echte telefoon
  - [x] Grotere kaart in de hero (01-01-2027). Getest in Chromium en WebKit op 390 en 320px in NL en EN, niet op een echte telefoon
  - [x] Nieuwe subtekst in de hero: "Vind de set die bij je past." (01-01-2027)
  - [x] Menu als één vlak met het slapende katje, dat verder naar beneden zakt als je een pagina kiest (01-01-2027). Bekeken in Chromium en WebKit op 390 en 320px, niet op een echte telefoon
  - [x] Kaarten in de hero schuiven vanzelf door (01-01-2027). Getest in Chromium en WebKit, niet op een echte telefoon
  - [x] Derde feedback van Emily (01-01-2027): nieuwe huisregels, minder bedragen, bijvullen boeken eenvoudiger, vak "Aanbetaling", kattenvraag weg. Doorlopen in Chromium en WebKit op 390 en 320px in NL en EN, niet op een echte telefoon
  - [ ] **Emily:** de overige vragen in `ux-review.md`, en alle teksten nalezen
  - [ ] **Gebruiker:** de beweging bekijken op een echte iPhone en Android, ook in de browser van Instagram
  - [x] 2-1-2027: telefoons sloten de home na een paar seconden ("Kan deze pagina niet openen"). Waarschijnlijke oorzaak: de live vervaagde foto achter de glasrand van de kaarten. In WebKit liep het geheugen daarmee op tot 2,9 GB, nu blijft het rond 1,3 GB. De waas wordt nu bij het bouwen gemaakt (`src/lib/haze.ts`)
  - [ ] **Gebruiker:** op een echte iPhone controleren dat de pagina niet meer sluit
  - [x] 2-1-2027: geen rand meer om de kaarten of knoppen na een tik (met het toetsenbord nog wel), en de tekst komt terug in de boekknop als je het menu sluit
  - [x] 1-1-2027: één boekknop die van plek en vorm verandert (`dock.js`): in de hero, bij het consult, bijvullen, elke set op Prijzen, de katten, de huisregels en het consult bij de extra's. Getest in Chromium en WebKit op 390 en 320px, niet op een echte telefoon
  - [x] 1-1-2027: menu zonder Boeken en zonder katje, met NL/EN en de roze boekknop die meekomt. Getest in Chromium en WebKit op 390 en 320px, niet op een echte telefoon
  - [x] 1-1-2027: venster met prijs en uitleg vernieuwd: vaste glazen lijst, sets naast elkaar, roze knop komt mee. Getest in Chromium en WebKit op 320, 390 en 430px, niet op een echte telefoon
  - [x] 1-1-2027: roze knop als laatste woord in de menulijst, in glazen letters, ook op de boekpagina (terug naar waar je was); Terug blijft in beeld bij het boeken, met "Opnieuw" erbij. Niet getest op een echte telefoon
  - [x] 1-1-2027: boekknop groeit uit tot roze scherm dat op de boekpagina wegschuift; "Boeken" in het menu 5% groter. Niet getest op een echte telefoon
  - [x] 2-1-2027: animaties van de boekknop, het venster en het roze scherm werkten niet op het testadres (tijden werden na het bouwen 1000 keer te kort gelezen). Hersteld, en alle browsertests gedraaid op de gebouwde versie
- **Oplevering per chat:** werkende pagina's op het testadres; roadmap bijgewerkt.
- **Van de eigenaar:** ontbrekende foto's, Instagram-koppeling autoriseren, EN-teksten globaal checken.

## Stap 8: Testen & live ⬜
**Pas beginnen als de gebruiker zegt dat we live gaan.** Tot die tijd: stap 7e.

Plan en checklist: [`launch.md`](launch.md). Deel A (domein naar Cloudflare) en B (e-mail en de melding aan Emily) mogen al eerder.
Startprompt: [`prompts/11-testen-en-live.md`](prompts/11-testen-en-live.md).
- [ ] **Openingstijden:** veranderen waarschijnlijk nog. Vraag de nieuwe tijden voor livegang en pas ze aan in `src/data/business.json`, `business-info.md`, Setmore en het Google Bedrijfsprofiel.
- Testen op echte telefoons (iPhone + Android), **vooral in de Instagram in-app browser** (taaldetectie,
  Setmore-link, Stripe-betaling), Lighthouse/toegankelijkheid, alle boeklinks.
- Setmore Pro afronden: herinneringen, NL-taal, en de losse Setmore-pagina dicht of nergens meer gelinkt (zie `booking-plan.md`, stap F).
- Oude WordPress-site uit, domein lashymeow.com koppelen, Google Bedrijfsprofiel (servicegebied, adres verborgen) + Reserve with Google,
  Search Console, link in Instagram-bio, prijslijst-story vervangen.
- **Afronden:** site live op eigen domein; checklist in `docs/launch.md` afgevinkt.

## Stap 9: Overdracht & onderhoud ⬜
- Korte handleiding voor de eigenaar (`docs/handleiding.md`): prijzen wijzigen, foto per stijl vervangen,
  tekst aanpassen, wat automatisch gaat (feed, rebuilds), wie te bellen bij problemen.
- Afspraken over beheer (token-verversing, kosten domein/hosting).

---

## Eigenaar-spoor (doorlopend, nu al starten)
Dingen met doorlooptijd die niet op een chat hoeven te wachten. De gebruiker regelt dit met haar.
- [ ] Policyteksten *Aanbetaling* en *Locatie* nalezen
- [ ] Logo als origineel bestand (SVG of transparante PNG) — nodig in stap 5
- [ ] Foto's: 9 ontvangen op 21-12-2026 (originelen in `docs/fotos/emily/`, metadata verwijderd). In de home: Mega classics, Wet set, Anime lashes (foto 5), Custom lash set, Butterfly set en Light volume (foto 9). **Nog nodig: One by one en Volume** (nu nog de Setmore-foto). Open: hoort foto 4 bij Anime lashes? Foto 8 is Light volume met wispy accenten, bruikbaar bij die extra
- [x] Krullen doorgeven (ontvangen op 29-12-2026, staan op Info)
- [ ] Lengtes in mm doorgeven, en omschrijvingen van Volume en Butterfly set controleren — nodig in stap 4
- [ ] Bijvullen week 1 (Anime lashes) ook van Setmore halen; op de site staat het niet meer
- [ ] Info, huisregels: klopt "verwijderen + nieuwe set" voor een set van een andere stylist? (gemarkeerd op de site)
- [ ] Naam van de set in het bijschrift van elke Instagram-post (scheelt "welke set is dit?")
- [ ] **Eerst doen:** straatnaam van de openbare Setmore-pagina halen (het is haar huisadres)
- [ ] Setmore Pro activeren, API-toegang aanvragen en een Stripe-account maken (niet in Setmore koppelen) — nodig in 7f, Emily is bezig (29-12-2026)
- [ ] Nieuwe openingstijden doorgeven (veranderen waarschijnlijk), voor livegang
- [x] KvK-inschrijving: 42269115, staat op de site (29-12-2026)
- [ ] Google Bedrijfsprofiel **bestaat al** (zie `business-info.md`): checken of zij er beheerder van is, categorie specifieker maken, reviews laten vragen (Setmore Pro kan dat). Website-knop later naar de nieuwe site
- [ ] Hostinger: toegang tot het account (voor de nameservers) en wanneer verlopen domein en hostingpakket? Nodig voor deel A van [`launch.md`](launch.md)

## Open beslissingen en wanneer we ze nemen
| Beslissing | Stap | Opmerking |
|---|---|---|
| Teksten van de home | 7b | Gebruiker akkoord op hoofdlijnen (23-12-2026); Emily leest ze nog na |
| Bron reviews (Setmore-screenshots, handmatig, later Google) | 4 | |
| Exacte kleuren, fonts, logo-gebruik | 5 | Richting besloten: moodboard 6, Paytone One |
| Logo-beeldmerk (idee: kat met wimpers op de letters) | 5 | Besloten: de m is de poes, staat op de site |
| Boeken per dienst: deeplink-formaat Setmore | 6/8 | Gevonden en getest zonder Pro, zie `setmore.md`. Nog kiezen: wat als een link ooit niet meer werkt |
| E-mailadres op lashymeow.com, en in welk Cloudflare-account het domein komt | 8 | Hosting is besloten: Cloudflare (1-1-2027). Voorstellen in `launch.md` |
| Hoe ziet de site eruit op een computer? Nu een kolom van 430px in het midden | 7/8 | Ontworpen voor de telefoon; niet apart ontworpen voor brede schermen |
| Oude URL's van de WordPress-site (`/policy/`, `/faq/`, `/booking/`) doorsturen naar de nieuwe pagina's | 8 | Google toont nu nog oude info (o.a. €15-aanbetaling); doorsturen en Search Console laten herindexeren |

## Werkwijze tussen chats
**Start van een chat:** de gebruiker plakt de startprompt uit `docs/prompts/NN-naam.md`. Claude leest
`CLAUDE.md`, `concept.md`, `decisions.md`, `roadmap.md` en de bestanden die de prompt noemt.

**Einde van een chat (checklist):**
1. `decisions.md`: nieuwe beslissingen toevoegen (datum, beslissing, waarom).
2. `roadmap.md`: stap afvinken, links naar opleveringen/artifacts toevoegen, volgende stap markeren ⬅️.
3. `concept.md`: bijwerken als een voorstel besloten is of de inhoud verandert.
4. Opleveringen in de repo (markdown/assets); artifacts met link vermelden in de roadmap.
5. Feedback van de eigenaar die nog openstaat → eigenaar-spoor of open beslissingen.
6. Startprompt voor de volgende stap schrijven in `docs/prompts/` (zelfde opbouw als
   `03-onderzoek-inspiratie.md`: lees eerst, doel, werk, oplevering, afronden).
7. Commit (Engelse commit message).

**Feedback van de eigenaar:** de gebruiker laat haar artifacts/links op haar telefoon zien en neemt haar
feedback mee naar de volgende chat (of zet die in de startprompt).
