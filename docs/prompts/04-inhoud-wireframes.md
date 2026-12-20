We gaan verder met de website voor lashymeow. Dit is **stap 4: Inhoud & wireframes** (zie `docs/roadmap.md`).

**Lees eerst:** `CLAUDE.md`, `docs/concept.md`, `docs/decisions.md`, `docs/roadmap.md` (vooral stap 4 en de werkwijze onderaan), daarna `docs/business-info.md`, `docs/policy.md` en de conclusies en "doen / niet doen" in `docs/research.md`. Bekijk het gekozen moodboard: `docs/moodboard/v6.html` (https://claude.ai/artifact/Ar5JEyQPGkANJYJ8kHmYM2). Wat in `decisions.md` staat is besloten; ga dat niet opnieuw bespreken.

**Doel van deze chat:** vastleggen wat er op elke pagina staat, in welke volgorde en met welke woorden. De vormgeving is gekozen, **de teksten in het moodboard niet**: regels als "ogen dicht", "van dichtbij", "zo werkt het" en de omschrijvingen per stijl waren invulling. Neem ze niet als uitgangspunt. Toon: persoonlijk en knus, het is bij haar thuis in de woonkamer. Het logo-beeldmerk is geen onderdeel van deze stap. Nog geen definitief ontwerp en geen Astro-code.

**Werk:**
1. **Toon eerst.** Schrijf voor het eerste scherm en één stijl (Light volume) drie duidelijk verschillende varianten, bijvoorbeeld nuchter, warm en speels. Laat mij kiezen voordat je de rest schrijft. Geef daarbij ook opties voor de handschriftregel op het eerste scherm, inclusief "geen handschrift".
2. **Sitemap en volgorde:** URL's (`/nl/...`, `/en/...`) en de sectievolgorde van Home, Stijlen & prijzen en Info & policy.
3. **Teksten NL** per sectie: intro, over mij, uitleg per stijl, extra's, hoe boeken werkt, FAQ, korte policy-samenvatting, contact en locatie, footer. Verzin geen feiten over haar, haar werkwijze of de stijlen: markeer wat zij moet aanvullen of controleren. Verander niets aan de policyregels zelf.
4. **SEO-basis:** zoekwoorden ("wimperextensions Tilburg", "lash extensions Tilburg"), paginatitels en meta-omschrijvingen.
5. **Klikbaar prototype** op 375px van de drie pagina's met de echte teksten, de vaste boekknop, taalwissel en navigatie. Houd het lo-fi en grijs, maar volg de opbouw van moodboard 6 (groot beeld, stijlkiezer, prijsregels). Geen animaties.

**Let op:**
- Setmore is leidend voor prijzen en duur. Geen straatnaam of huisnummer; het telefoonnummer is gewone tekst.
- Welke foto bij welke stijl hoort is nog onbekend; de koppeling in het moodboard was een gok.

**Oplevering:**
- `docs/content/`: één bestand per pagina, met NL-teksten en SEO-titels.
- `docs/sitemap.md`.
- Prototype-artifact; link in `docs/roadmap.md` bij stap 4.

**Keuzes die je van mij nodig hebt:** de toon, welke reviews op de site mogen, of ze een KvK-nummer heeft (footer), en wat er in "over mij" moet staan.

**Afronden** (zie de checklist "Einde van een chat" in `docs/roadmap.md`):
- Ik laat de eigenaar de teksten en het prototype zien en kom terug met haar correcties.
- Werk `decisions.md` en `roadmap.md` bij (stap 4 ✅, stap 5 en 6 ⬅️).
- Schrijf de startprompts voor stap 5 en 6 (`docs/prompts/05-...md` en `06-...md`).
- Commit.

Stel me vragen waar je echt een keuze van mij nodig hebt.
