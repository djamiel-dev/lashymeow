We gaan verder met de website voor lashymeow: **stap 7c, koppelingen en vindbaarheid**.

**Eerst controleren:** staat dit bestand in je checkout en is `src/pages/[lang]/[prices].astro` er? Zo niet, haal eerst `main` binnen.

**Lees eerst:** `CLAUDE.md`, `docs/concept.md`, `docs/decisions.md`, `docs/roadmap.md` (stap 7 en de open beslissingen), `docs/tech.md`, `docs/sitemap.md` en `docs/setmore.md`. Bekijk daarna de site (`npm run dev`).

**Doel:** de site is goed vindbaar in Google, ziet er goed uit als je hem deelt, en toont haar nieuwste resultaten zonder extra werk.

**Vraag me eerst (kort, met jouw advies):**
1. Instagram-feed: Behold of de officiële API? Zoek de actuele gratis limieten op. Voor beide moet Emily haar account koppelen.
2. Kaart van de omgeving: een stilstaande kaart zonder cookies, of Google Maps (dan is een cookiebanner nodig)?
3. Bezoekers meten: niet, of cookieloos?

**Bouwen:**
1. **Vindbaarheid (kan zonder Emily):** gestructureerde gegevens (BeautySalon, zonder straatnaam), `sitemap.xml`, `robots.txt`, deelafbeelding per pagina.
2. **Kaart** van de omgeving bij "Waar en wanneer", zonder speld op haar adres.
3. **Privacyverklaring** op `/nl/privacy/`, gelinkt in de footer. Het KvK-nummer blijft een placeholder tot het er is.
4. **Resultaten uit Instagram:** alleen posts met #bookwithsetmore, opgehaald bij het bouwen, foto's lokaal opgeslagen. Lukt het ophalen niet, dan blijft de vorige versie staan. Pas bouwen als het account gekoppeld is.
5. Setmore API voor prijzen alleen als Pro actief is.

**Vast:** stijl van de home, geen straatnaam, testadres blijft `noindex`, niets verzinnen (`{{...}}` en `[[...]]` blijven zichtbaar), mobiel eerst op 375px met screenshots.

**Neem mee als ik het heb:** testadres op Cloudflare, feedback op Prijzen, Bijvullen en Info, correcties van Emily, foto's voor One by one en Volume, KvK-nummer.

**Oplevering:** het bovenstaande op het testadres, docs bijgewerkt, en de startprompt voor stap 7b (Engels) als Emily de teksten heeft nagelezen, anders stap 8 (testen en live).
