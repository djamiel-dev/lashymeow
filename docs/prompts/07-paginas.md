We gaan verder met de website voor lashymeow: **stap 7a, de pagina's Prijzen, Info en Bijvullen bouwen** in de echte site.

**Eerst controleren:** staat `docs/prompts/07-paginas.md` in je checkout? Zo niet, dan werk je op een oude versie: haal `main` binnen, of `claude/gracious-heisenberg-sq9ql9` als die nog niet is samengevoegd.

**Lees eerst:** `CLAUDE.md`, `docs/concept.md`, `docs/decisions.md`, `docs/roadmap.md` (stap 6, 7 en de open beslissingen), `docs/tech.md`, `docs/sitemap.md`, `docs/policy.md` en `docs/business-info.md`. Bekijk daarna de home (`npm run dev`) en de inhoud van de drie pagina's in `docs/wireframes/ronde-3/`: `concepten.js` (`prijzen`, `info`, `bijvullen`) en `inhoud.js` (`EXTRAS`, `POLICY`).

**Doel:** de drie pagina's staan op het testadres, in de stijl van de home, en alle links in menu en home werken.

**Vraag me eerst (kort, met jouw advies):**
1. Komt er een aparte pagina Bijvullen? Voorstel: ja, handig als link in een DM of highlight.
2. Akkoord op de adressen `/nl/prijzen/`, `/nl/bijvullen/` en `/nl/info/`?

**Bouwen:**
1. **Prijzen:** acht sets van natuurlijk naar vol, met nieuwe set, bijvullen per week en duur; per set foto, uitleg en boekknop. Daaronder de extra's en wat je nu betaalt (€20 aanbetaling, gaat van de prijs af, krijg je niet terug). Alles uit `src/data/services.json`.
2. **Info:** de volledige policy, in de volgorde waarin je hem nodig hebt: je boekt, voor je komt, op de dag zelf, thuis. Per onderwerp een korte regel, met de volledige tekst achter een tik. Alles in de HTML.
3. **Bijvullen:** kies je set en hoe lang geleden je er was, dan prijs, duur en de directe link naar die dienst op Setmore (`setmore.week1` tot en met `week3`). Langer dan 3 weken: nieuwe set. Sets van een andere stylist worden niet bijgevuld.
4. Werkwijze voor een nieuwe pagina staat in `docs/tech.md`. Zet de pagina's in `src/lib/routes.ts` op `ready: true`.
5. Titels en omschrijvingen uit `docs/sitemap.md`; prijzen daarin komen uit het databestand.
6. Haal in `.pages.yml` bij Extra's de zin "Deze staan nog niet op de site" weg.

**Vast:**
- Stijl van de home: `src/styles/tokens.css`, dezelfde lucht tussen secties, donkerroze alleen op knoppen naar Setmore, geen scroll-animaties. Ronde 3 is alleen bron voor de inhoud, niet voor de vorm: die was te veel onder elkaar.
- Regels uit de policy en prijzen niet veranderen of verzinnen. Wat Emily nog moet aanleveren blijft zichtbaar gemarkeerd (`{{...}}`, `[[...]]`).
- Geen straatnaam. Engels volgt in stap 7b; de Engelse versies tonen "English is coming".
- Mobiel eerst: beoordeel alles op 375px met screenshots, en laat ze mij zien.

**Let op:** in het uitlegvenster op de home breekt "Bijvullen, week 2" op 375px af vóór de 2 (stond ook zo in het prototype). Los dat op als je de prijstabel maakt.

**Neem mee als ik het heb:** feedback na het bekijken op een echte iPhone en Android, correcties van Emily op de teksten, foto's voor One by one en Volume, KvK-nummer.

**Oplevering:** drie pagina's op het testadres, `docs/decisions.md` en `docs/roadmap.md` bijgewerkt, en de startprompt voor stap 7b (Engels) of 7c (koppelingen en SEO), afhankelijk van of Emily de teksten heeft nagelezen.
