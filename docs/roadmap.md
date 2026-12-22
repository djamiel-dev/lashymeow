# Roadmap

Elke stap is een eigen chat met een startprompt in `docs/prompts/` (genummerd). Statussymbolen: ✅ af,
⬅️ volgende, ⏳ bezig, ⬜ nog niet begonnen.

## Overzicht

```
3 Onderzoek & inspiratie
        ↓
4 Inhoud & wireframes  (sitemap, concept-teksten NL, klikbaar lo-fi prototype)
        ↓
5 Visueel ontwerp & brand kit   ∥   6 Techniek & opzet  (parallel, onafhankelijk)
        ↓                              ↓
7 Bouwen (meerdere chats: 7a, 7b, 7c)
        ↓
8 Testen & live
        ↓
9 Overdracht & onderhoud

Doorlopend: eigenaar-spoor (foto's, logo, Setmore Pro, Google Bedrijfsprofiel, KvK, domein)
```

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

## Stap 4: Inhoud & wireframes ⏳ (chat 4, gestart 20-12-2026)
- [x] Ronde 1: Kiezer, Vraag maar, Lookbook (bron: `docs/wireframes/ronde-1/`). Vervangen: uitgegaan van manieren om info te tonen, niet van de bezoeker
- [x] Customer journey Instagram → site → Setmore, met drempels → [`customer-journey.md`](customer-journey.md)
- [x] Ronde 2, twee versies: Jouw set en Eerste keer (bron: `docs/wireframes/ronde-2/`)
- [x] Antwoorden van Emily verwerkt → `business-info.md`, `policy.md`, `decisions.md`
- [x] Ronde 3, één versie: **https://claude.ai/artifact/MUux8JSM7NDGCcAVe7NaQE** (bron: `docs/wireframes/ronde-3/`)
- [x] Voorstel URL's, SEO-titels en sectievolgorde → [`sitemap.md`](sitemap.md)
- [ ] Akkoord op twee voorstellen: knoptekst "Bekijk vrije tijden" in plaats van "Boek nu", en een aparte pagina Bijvullen
- [x] Feedback op ronde 3: inhoud klopt, maar te veel op één pagina, visueel te zwak, te weinig gevoel, menu onduidelijk
- [x] Ronde 4, vijf concepten voor de home (alleen home en menu): **https://claude.ai/artifact/UwcNzJ1ntmiesYozu33KXD** (bron: `docs/wireframes/ronde-4/`, prompt: [`prompts/04b-vijf-concepten.md`](prompts/04b-vijf-concepten.md))
  1. Al klaar (gemak): vergrendelscherm, meldingen, een dag die je verschuift
  2. Ogen dicht (rust): zes stories, het oog gaat langzaam open
  3. Kijk me aan (zelfvertrouwen): muur van acht ogen, de opening is de keuze
  4. Verliefd (verlangen): sets vegen tot je een match hebt
  5. Vanavond (voorpret): poster, kalender van 21 dagen, toegangskaartje. Voorkeur van Claude, met de ogenmuur uit 3 als manier om te kiezen
- [x] Feedback op ronde 4: te creatief en te ingewikkeld; terug naar een logische opbouw. Katten en het menu met grote woorden gaan mee
- [x] Ronde 5, één logische home in de stijl van moodboard 6, met een kaartenstrook van de acht sets als hero en per set prijs en uitleg: **https://claude.ai/artifact/Csh9dpJgaeddbT8RvG5y9R** (bron: `docs/wireframes/`)
- [x] Eerste feedback op ronde 5 verwerkt (chat 21/22-12-2026, zelfde artifact): meer ruimte in de hero; donkerroze alleen op de boekknoppen, consultblok in zand; kaartjes met een rand van doorzichtig glas, 290 × 262, de naam in een glazen notch en onderaan alleen "Prijs en uitleg" (geen prijs); Emily's eigen foto's voor zes sets (originelen in `docs/fotos/emily/`); kop "Mooi in elke oogopslag" / "Beauty in Every Blink" met "10 minuten lopen vanaf Tilburg Centraal."; boekstappen heten "Boeken in een knipoog" met een getekende knipoog rechtsboven. Details in `decisions.md`
- [ ] Rest van de feedback op ronde 5 ⬅️ (gebruiker, samen met Emily), daarna startprompt [`prompts/04c-gekozen-concept.md`](prompts/04c-gekozen-concept.md)
- [ ] Laatste vragen aan Emily: onder "Uitleg" in ronde 3 (krullen en lengtes, stijlen die ze niet doet, plek die vrijkomt) en onder "Vragen aan Emily" in ronde 5
- [ ] Home afmaken en Prijzen, Bijvullen en Info uitwerken, definitieve teksten in `docs/content/`, startprompts 5 en 6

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

## Stap 5: Visueel ontwerp & brand kit ⬜ (parallel aan 6)
**Doel:** één consistente huisstijl voor site, Instagram en Setmore.
- **Input:** gekozen sfeerrichting, wireframes, branding-README, logo (origineel van eigenaar).
- **Werk:**
  - Exacte kleuren (met contrastcheck), lettertypes (Paytone One, Nunito Sans, Caveat; controleren en vastleggen),
    iconen, knoppen, kaarten, prijsrij, spacing.
  - **Logo-beeldmerk uitwerken:** nu alleen "LASHYMEOW" in Paytone One. Idee uit stap 3: een kat met dichte ogen
    en wimpers die op de letters zit. Varianten schetsen, ook klein (favicon, Instagram-profielfoto).
  - Hi-fi mockups op 375px van Home en Stijlen & prijzen (Info & policy volgt uit dezelfde onderdelen).
  - Brand kit voor Canva: kleurcodes, fonts, logo-varianten, patroon als PNG, plus voorbeeldtemplates
    (highlight-cover, prijslijst-story met link naar de site).
  - Setmore-instellingen: kleuren/logo voor de boekingspagina.
- **Oplevering:** `docs/design/` met `tokens.md` (kleuren, fonts, maten, de bron voor de CSS),
  `brand-kit.md` (instructie voor Canva/Setmore), assets (logo); stijlgids-artifact + hi-fi mockups.
- **Van de eigenaar:** logo-origineel, keuze/akkoord op stijl, brand kit in Canva zetten.
- **Afronden:** stijl akkoord, tokens vastgelegd in `decisions.md`.
- **Tools:** artifact (HTML stijlgids + mockups, dezelfde CSS-variabelen als de echte site); Canva-instructie in markdown.

## Stap 6: Techniek & opzet ⬜ (parallel aan 5)
**Doel:** techniekkeuzes vastleggen en een leeg project op een testadres live hebben.
- **Input:** concept (techniekvoorstel), setmore.md, decisions.
- **Werk:** de technische open beslissingen nemen (zie tabel), Behold/Instagram-feed proefdraaien,
  Setmore-links per dienst uitzoeken (als Pro actief is), Astro-skelet met i18n en databestand voor prijzen,
  GitHub-repo + hosting met automatische deploy naar testadres.
- **Oplevering:** `docs/tech.md` (keuzes + waarom), werkend skelet in de repo op een testadres.
- **Van de eigenaar:** Instagram-koppeling autoriseren (Behold), eventueel Setmore Pro-toegang.
  **Van de gebruiker:** GitHub- en hostingaccount.
- **Afronden:** keuzes in `decisions.md`, testadres in deze roadmap, startprompt 7a.
- **Tools:** Claude Code (terminal), browser voor checks.

## Stap 7: Bouwen ⬜ (meerdere chats)
- **7a Basis:** layout, header met taalwissel, vaste boekknop, footer, design tokens als CSS, taaldetectie.
- **7b Pagina's:** Home, Stijlen & prijzen (uit databestand), Info & policy; EN-vertaling van de teksten.
- **7c Koppelingen & SEO:** Instagram-feed (bij build, foto's lokaal), kaart, structured data
  (BeautySalon), sitemap.xml, meta/OG-afbeeldingen, eventueel Setmore API voor prijzen.
- **Oplevering per chat:** werkende pagina's op het testadres; roadmap bijgewerkt.
- **Van de eigenaar:** foto per stijl (originelen), EN-teksten globaal checken.
- **Tools:** Claude Code; browser (in-app/Chrome) op 375px voor visuele checks.

## Stap 8: Testen & live ⬜
- Testen op echte telefoons (iPhone + Android), **vooral in de Instagram in-app browser** (taaldetectie,
  Setmore-link, Stripe-betaling), Lighthouse/toegankelijkheid, alle boeklinks.
- Setmore Pro afronden: Stripe, deposit, booking form met policy-akkoord, huisstijl, branding uit, NL-taal.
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
- [ ] Foto's: één vaste foto per stijl, originele bestanden — nodig in stap 7b. **21-12-2026 ontvangen** (9 foto's, in `docs/fotos/emily/`, metadata verwijderd): in het prototype staan nu Mega classics, Wet set (onderste oog van de collage), Anime lashes (foto 5), Custom lash set, Butterfly set en Light volume (foto 9). Nog nodig: One by one en Volume. Open: hoort foto 4 bij Anime lashes? Foto 1 en 8 zijn ook Light volume; 8 is met de extra "Wispy / spikes accenten" (€5), misschien bruikbaar om die extra te laten zien
- [ ] Krullen en lengtes doorgeven, en omschrijvingen van Volume en Butterfly set controleren — nodig in stap 4
- [ ] Naam van de set in het bijschrift van elke Instagram-post (scheelt "welke set is dit?")
- [ ] Straatnaam van de openbare Setmore-pagina halen
- [ ] Setmore Pro activeren + Stripe koppelen — nodig in stap 6 (links per dienst, API) en 8
- [ ] KvK-inschrijving: is die er? (KvK-nummer hoort op de site, zie open beslissingen)
- [ ] Google Bedrijfsprofiel **bestaat al** (zie `business-info.md`): checken of zij er beheerder van is, categorie specifieker maken, reviews laten vragen (Setmore Pro kan dat). Website-knop later naar de nieuwe site
- [ ] Hostinger: toegang tot het account (voor DNS) en wanneer verlopen domein en hostingpakket? Nodig in stap 6/8

## Open beslissingen en wanneer we ze nemen
| Beslissing | Stap | Opmerking |
|---|---|---|
| Toon en teksten | 4 | Nog niets goedgekeurd; toon persoonlijk en knus |
| Sectievolgorde home, URL's/slugs NL en EN | 4 | |
| Bron reviews (Setmore-screenshots, handmatig, later Google) | 4 | |
| Juridische footer: KvK-nummer, privacyverklaring | 4 | KvK-nummer is wettelijk verplicht op een zakelijke site als ze ingeschreven is |
| Exacte kleuren, fonts, logo-gebruik | 5 | Richting besloten: moodboard 6, Paytone One |
| Logo-beeldmerk (idee: kat met wimpers op de letters) | 5 | Bewust uitgesteld, nu alleen de naam |
| Framework: Astro of alternatief | 6 | Voorstel Astro |
| Instagram-feed: Behold vs officiële API | 6 | Voorstel Behold; gratis limieten checken |
| **Prijzen zonder code bijhouden** zolang/als de Setmore API niet werkt | 6 | Databestand in de repo is niet "zonder code". Opties: Setmore API, simpele CMS-laag (bijv. Pages CMS/Decap), of jij past het aan op haar verzoek |
| Kaart: zonder cookies (OpenStreetMap/statische kaart) of Google Maps embed | 6 | Google Maps-embed zet cookies → cookiebanner nodig |
| Analytics: geen, of cookieloos (Cloudflare Web Analytics/Plausible) | 6 | |
| Boeken per dienst: deeplink-formaat Setmore | 6/8 | Gevonden en getest zonder Pro, zie `setmore.md`. Nog kiezen: wat als een link ooit niet meer werkt |
| Hosting: Netlify of Cloudflare Pages (DNS van lashymeow.com daarheen) of Hostinger zelf | 6 | Geplande rebuilds nodig (feed, prijzen). Domein is besloten. Hostinger-pakket opzeggen als het niet meer nodig is |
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
