We gaan verder met de website voor lashymeow: **stap 6, de techniek kiezen en de home meteen als echte site bouwen**.

**Eerst controleren:** staat `docs/prompts/06-techniek-en-home.md` in je checkout? Zo niet, dan werk je op een oude versie: haal `claude/amazing-hamilton-vfrs3m` binnen en ga daarop verder.

**Lees eerst:** `CLAUDE.md`, `docs/concept.md`, `docs/decisions.md`, `docs/roadmap.md` (vooral stap 6, 7 en de open beslissingen), `docs/setmore.md`, `docs/sitemap.md` en `docs/business-info.md`. Bekijk daarna het goedgekeurde ontwerp van de home in `docs/wireframes/`: `index.html`, `stijl.css`, `home.js` (kaartenstrook, uitleg per set, katten, menu), `knop.js` (glazen boekknop) en `inhoud.js` (diensten, prijzen, Setmore-id's, policy). Live: https://claude.ai/artifact/Csh9dpJgaeddbT8RvG5y9R

**Doel:** de home draait als echte site op een testadres dat ik op mijn telefoon kan openen. Daarna werken we daarin verder, niet meer in losse prototypes.

**Deel 1: kiezen.** Leg me deze keuzes kort voor, in gewone taal, met jouw advies en wat het kost. Controleer actuele prijzen en limieten. Wacht op mijn akkoord voordat je bouwt.
1. Framework (voorstel: Astro) en hosting (voorstel: Netlify of Cloudflare Pages).
2. Hoe Emily zelf prijzen aanpast zonder code, zolang de Setmore API niet werkt. Dit bepaalt hoe de prijzen worden opgeslagen.
Instagram-feed, kaart en statistieken hoeven nu nog niet; zorg alleen dat de keuzes ze niet in de weg zitten.

**Deel 2: bouwen.**
1. Project opzetten in de root van de repo, met `/nl/` en `/en/`. `/` kiest de taal van de telefoon en onthoudt een handmatige keuze.
2. Eén databestand voor diensten, prijzen en duur, met `docs/business-info.md` als bron. Teksten per taal in eigen bestanden, niet verspreid door de code.
3. Gedeelde basis: header met menu en taalwissel, vaste boekknop, footer, en de kleuren, letters en afstanden uit `stijl.css` als CSS-variabelen.
4. De home overzetten. Hij moet er op 375px hetzelfde uitzien als het prototype; vergelijk met screenshots. De uitleg naast het prototype (`aside.uitleg`) gaat niet mee.
5. Lettertypes zelf hosten en foto's laten verkleinen bij het bouwen. Originelen staan in `docs/fotos/emily/`.
6. Alle tekst staat in de HTML, ook wat achter een tik zit. In het prototype wordt veel met JavaScript gevuld; dat moet nu bij het bouwen gebeuren.
7. Testadres: vertel me stap voor stap wat ik moet aanklikken om de repo aan de hosting te koppelen. Zet het testadres op `noindex`.

**Vast:**
- Ontwerp en teksten van de home niet opnieuw ter discussie stellen. Emily leest de teksten nog na.
- Engels: zet de structuur klaar. Vertaal de home pas als de Nederlandse tekst akkoord is; tot die tijd is `/en/` duidelijk voorlopig.
- Geen straatnaam, geen aanbetaling op de home, geen scroll-animaties behalve het licht in de boekknop.
- Prijzen, policy en feiten niet veranderen of verzinnen. Wat Emily nog moet aanleveren blijft zichtbaar gemarkeerd.

**Oplevering:** werkende home op een testadres, `docs/tech.md` (keuzes, waarom, hoe je lokaal draait en hoe je live zet), keuzes in `decisions.md`, roadmap bijgewerkt met het testadres, en startprompt `07-paginas.md` voor Prijzen, Info en Bijvullen. De inhoud daarvan klopt al in `docs/wireframes/ronde-3/`; de stijl komt van de nieuwe home.
