# Concept

Status (28-12-2026): **alle pagina's zijn gebouwd, in het Nederlands en Engels**. We verbeteren de site nu verder (stap 7e in de roadmap); live gaan pas als de gebruiker het zegt. Vaste keuzes staan in [decisions.md](decisions.md);
dit document beschrijft het geheel. Wat hier als *voorstel* staat is nog niet besloten.

## Doel
1. **Vindbaar** zijn buiten Instagram (Google: "wimper extensions Tilburg", Google Maps).
2. **Twijfelaars overtuigen**: mensen die via Instagram komen en willen weten wat het kost, hoe het werkt, hoe het eruitziet en waar het is.
3. **Laagdrempelig boeken**: vanaf elke pagina binnen één tik naar de boekpagina.
4. **Minder werk voor haar**: minder DM-vragen (policy/FAQ op de site), prijzen op één plek, resultaten automatisch uit Instagram.

## Doelgroep
- Vooral jonge vrouwen uit Tilburg en omgeving die via Instagram/TikTok binnenkomen, **op de telefoon**.
- Nederlandstalig, plus Engelstalig (internationale studenten in Tilburg).

## Sitestructuur (besloten)
| Pagina | Inhoud |
|---|---|
| **Home** (scrollpagina) | Intro, sfeer, stijlen in een oogopslag, resultaten (Instagram-feed), reviews, hoe boeken werkt, contact & locatie, grote boekknop |
| **Stijlen & prijzen** | Per stijl: foto, korte uitleg, prijs nieuwe set + bijvullen, duur, "Boek"-knop. Extra's. Korte samenvatting policy (€20 aanbetaling, bijvullen max. 3 weken) |
| **Info & policy** | Volledige policy, voorbereiding, aftercare, FAQ (bron: [policy.md](policy.md)) |
| **Contact** (sinds 28-12-2026) | WhatsApp, Instagram, TikTok, kaart en openingstijden |

Galerij is een sectie op de home; kan later een eigen pagina worden.
Op elke pagina: **vaste "Boek nu"-knop** onderaan het scherm op mobiel en een **NL/EN-wissel** in de header.

## Contact & locatie (besloten)
- WhatsApp-knop (06 33016763), telefoonnummer als gewone tekst (**geen** tik-om-te-bellen), Instagram @lashymeow, TikTok @lashym3ow.
- Locatie: "Tilburg, ± 10 min lopen vanaf Centraal Station", kaart van de omgeving, betaald parkeren.
  **Geen straatnaam of huisnummer.** Ze stuurt het exacte adres binnen 24 uur na boeking.
- Openingstijden (zie [business-info.md](business-info.md)).

## Taal (besloten)
- Startaal volgt de taal van de telefoon (Engels → EN, anders NL); handmatige keuze wordt onthouden.
- De Setmore-boekingsflow zelf is in één taal (accountinstelling): Nederlands.

## Boeken (besloten)
- Boeken op de eigen site (sinds 28-12-2026): `/nl/boeken/` met eerst de keuze van de behandeling, daarna ons eigen boekscherm (sinds 29-12-2026, zie [booking-plan.md](booking-plan.md)).
- Aanbetaling €20 direct bij boeken via **Stripe op onze eigen site**, met iDEAL of een kaart.
- Setmore Pro komt binnenkort. Dan ook: SMS-herinneringen, booking form met akkoord op de policy, Setmore-branding weg.

## Prijzen en aanbod (besloten)
- **Setmore is leidend** voor diensten, prijzen en duur ([business-info.md](business-info.md)).
- Start: prijzen in `src/data/services.json` (overgenomen uit Setmore); Emily past ze aan via Pages CMS én in Setmore.
- Later: automatisch ophalen via de **Setmore API** (Pro) bij elke build + periodieke rebuild. API nog niet geverifieerd, zie [setmore.md](setmore.md).
- Uitleg en foto's per stijl beheren we op de site zelf.

## Contentbronnen (besloten)
| Soort | Voorbeelden | Bron | Verandert |
|---|---|---|---|
| Automatisch | Resultaten / galerij | Instagram-posts met **#bookwithsetmore** (zakelijk account) | Wekelijks |
| Automatisch (later) | Prijzen en duur | Setmore API | Af en toe |
| Bronbestanden | Stijlen en uitleg, extra's, policy, FAQ, openingstijden, contact, vaste foto per stijl, alle teksten NL/EN | Bestanden in de repo | Zelden |

### Instagram-feed (besloten 28-12-2026: officiële API, zie [tech.md](tech.md))
De oude Instagram Basic Display API bestaat sinds eind 2024 niet meer.
1. **Officiële Instagram API (Instagram Login).** Gratis, geen derde partij; token verloopt na 60 dagen en moet automatisch ververst worden.
2. **Feed-dienst met JSON-feed (bijv. Behold).** Sneller op te zetten, zelf vormgeven; afhankelijk van derde partij, gratis limieten nog checken.

Gekozen: optie 1, via een Facebookpagina. Foto's bij het bouwen mee opslaan zodat de site snel en stabiel blijft. Filter op #bookwithsetmore.

## Techniek (besloten 23-12-2026, zie [tech.md](tech.md))
- **Astro**: statische site met `/nl/` en `/en/`.
- **Hosting**: alles op Cloudflare, met het domein lashymeow.com dat bij Hostinger geregistreerd blijft (1-1-2027), zie [launch.md](launch.md).
- **Prijzen**: Emily past ze aan in Pages CMS; ze staan in één bestand in de repo.
- **Kaart** (besloten): eigen tekening van de omgeving + link "Route naar het station".
- **Vindbaarheid** *(voorstel)*: Google Bedrijfsprofiel, Reserve with Google, lokale SEO met structured data (BeautySalon).

## Branding (richting besloten 20-12-2026)
Warm en persoonlijk: cacaobruin, zand, crème en één roze voor de boekknop, foto's in kleur, Paytone One voor koppen, geen scroll-animaties: [moodboard 6](https://claude.ai/artifact/Ar5JEyQPGkANJYJ8kHmYM2). Logo-beeldmerk volgt later.
Kleuren, letters en afstanden staan vast in de site (`src/styles/tokens.css`). Het logo volgt in stap 5. Hieronder het eerdere voorstel, **vervallen** voor de site:

Analyse en voorstel: [branding/README.md](branding/README.md). Huidige stijl is een startpunt, doel is meer
consistentie (ook voor Instagram en Setmore). Kort: crème + donkerbruin + zacht roze, ruitpatroon als signatuur,
boog-logo, script alleen als accent, van ~6 naar 3 lettertypes.

## Policy
Volledige policy, aftercare en boekinstructie: [policy.md](policy.md). **Komt volledig op de site** (NL + EN),
met een korte samenvatting bij prijzen en boekknop. Secties *Aanbetaling* en *Locatie* zijn bijgewerkt en worden
al gebruikt; eigenaar leest ze later na.

## Open punten
Volledige planning, eigenaar-spoor en open beslissingen per stap: [roadmap.md](roadmap.md).
**Voor de eigenaar**
1. Policyteksten *Aanbetaling* en *Locatie* nalezen.
2. Straatnaam van de openbare Setmore-pagina halen? (Mogelijk via Settings > Booking preferences > Customization.) Haar keuze.
3. Foto's: een vaste foto per set aanleveren (originele bestanden).
4. Logo als origineel bestand (liefst SVG of transparante PNG).
5. Teksten: "over mij", uitleg per stijl, FAQ. Claude schrijft concepten op basis van Setmore, zij corrigeert.
6. Toegang tot Hostinger (domein lashymeow.com), en wie hosting/domein betaalt en beheert.

**Technisch / later**
7. Setmore Pro actief → API en links per dienst testen, Stripe koppelen.
8. Instagram koppelen, stappen in [tech.md](tech.md).
