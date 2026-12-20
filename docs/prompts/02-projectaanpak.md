We gaan verder met de website voor lashymeow. In de vorige chat hebben we alle context opgebouwd; die staat in deze repo.

**Lees eerst:** `CLAUDE.md`, `docs/concept.md`, `docs/decisions.md`, `docs/roadmap.md`, en daarna `docs/business-info.md`, `docs/policy.md`, `docs/setmore.md` en `docs/branding/README.md` (bekijk ook de afbeeldingen in `docs/branding/huidig/`). Wat in `decisions.md` staat is besloten; ga dat niet opnieuw bespreken.

**Doel van deze chat:** samen een projectaanpak bedenken voor hoe we van concept naar een live website gaan. Nog niets bouwen of ontwerpen; alleen plannen.

Mijn idee is om vóór het echte bouwen een paar stappen los aan te pakken, elk in een eigen chat:
1. **Onderzoek & inspiratie**: vergelijkbare oplossingen (lash-/beautystylisten, vooral aan huis en vooral mobiel), wat werkt goed en wat niet, en inspiratie voor sfeer en layout.
2. **Wireframes**: mobile first, voor de pagina's uit het concept.
3. **Design system**: kleuren, typografie, componenten, het ruitpatroon, en zo dat ze het ook voor Instagram en Setmore kan gebruiken.
4. Daarna pas **bouwen**, en uiteindelijk **live**.

Ik wil van je:
- Een kritische blik op deze volgorde en indeling: klopt het, mist er iets (bijv. teksten/copy, foto's, techniekkeuze, Setmore Pro-inrichting, SEO), moet iets eerder of later, kan iets samen?
- Per stap: doel, input, oplevering (wat staat er aan het eind in de repo of als artifact), wat er van de eigenaar nodig is, en hoe we het afronden.
- Welke tools we per stap gebruiken (bijv. Figma, artifacts, een klikbaar HTML-prototype) en waarom.
- Welke beslissingen er nog open staan en in welke stap we die nemen (bijv. Astro vs alternatief, hosting, Instagram-feedoptie).
- Een werkwijze voor het meenemen van context van chat naar chat: per stap een startprompt in `docs/prompts/`, en wat we na elke stap bijwerken.

Stel me vragen waar je echt een keuze van mij nodig hebt. Leg het uiteindelijke plan vast in `docs/roadmap.md` (en beslissingen in `docs/decisions.md`), en schrijf de startprompt voor de eerste stap in `docs/prompts/`.
