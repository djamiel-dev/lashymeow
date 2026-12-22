# Beslissingen

Formaat: datum, beslissing, waarom. Alleen echt besloten dingen; voorstellen staan in `concept.md`.

| Datum | Beslissing | Waarom |
|---|---|---|
| 2026-12-12 | Boeken loopt via Setmore (Pro) | Gebruikt ze al; Pro voegt aanbetalingen, SMS-herinneringen en API toe |
| 2026-12-12 | Site is mobile first | Meeste bezoekers komen via Instagram op de telefoon |
| 2026-12-12 | Site is tweetalig NL/EN met makkelijke taalwissel | Wens eigenaar; Engelstalige klanten in Tilburg |
| 2026-12-12 | Locatie: alleen omgeving tonen ("Tilburg, dichtbij Centraal Station") met kaart van de buurt, geen straatnaam of huisnummer. Exact adres via Setmore-bevestiging na boeken | Het is haar thuisadres; privacy vs vindbaarheid |
| 2026-12-12 | Structuur: home is een scrollpagina met alles kort, plus aparte pagina's voor Stijlen & prijzen en Info & policy (galerij/contact als secties op home, eventueel later eigen pagina) | Prettig op mobiel en toch vindbaar per onderwerp in Google |
| 2026-12-12 | Contact: WhatsApp-knop (zelfde nummer als telefoon), telefoonnummer als gewone tekst (geen tik-om-te-bellen-link), Instagram en TikTok (@lashym3ow) | Wens eigenaar |
| 2026-12-12 | Content in twee soorten: (1) "resultaten"-feed die automatisch haar recente Instagram-posts toont; (2) vaste bronbestanden in de repo voor alles wat zelden verandert (stijlen, uitleg, policy, FAQ, vaste foto's per stijl) | Galerij hoeft niet handmatig bijgehouden te worden; vaste content blijft onder controle en snel |
| 2026-12-12 | Aanbod (welke sets/extra's) volgt de Setmore-boekingspagina; foto's per set levert de eigenaar later aan | Setmore is de bron voor het aanbod |
| 2026-12-12 | **Setmore is leidend** voor diensten, prijzen en duur. Bij verschillen met Instagram (bijv. prijslijst-story) geldt Setmore | Eén bron van waarheid |
| 2026-12-12 | Aanbetaling (€20) wordt direct bij het boeken betaald via **Stripe in Setmore** (Pro) | Geen handmatige betaallinks/WhatsApp meer; policytekst wordt hierop aangepast |
| 2026-12-12 | Exact adres: binnen 24 uur na boeken neemt de eigenaar persoonlijk contact op met de klant en stuurt het adres. Dit wordt vooraf vermeld op de site | Setmore kan het adres niet alleen in de bevestiging tonen |
| 2026-12-12 | Geen technische controle op terugbetaling van aanbetalingen bij annuleren binnen 24 uur; policy blijft zoals hij is | Niet nodig volgens eigenaar |
| 2026-12-12 | Instagram-feed op de site toont alleen posts met **#bookwithsetmore** (gebruikt ze al voor resultaten) | Geen extra werk voor haar; alleen resultaten op de site |
| 2026-12-12 | Nieuwe policyteksten (aanbetaling via Stripe, adres binnen 24 uur) worden zo gebruikt; eigenaar controleert later | Niet blokkeren op review |
| 2026-12-12 | Instagram is een **zakelijk account** | Voorwaarde voor de automatische Instagram-feed is vervuld |
| 2026-12-12 | Foto's: haar eigen werk van Instagram, bij voorkeur de originele bestanden in hoge kwaliteit. Geen foto van haarzelf/werkplek (voor nu) | Wens eigenaar |
| 2026-12-12 | Standaardtaal volgt de taal van de telefoon (EN als die Engels is, anders NL), met een duidelijke wisselknop. Handmatige keuze wordt onthouden | Wens eigenaar |
| 2026-12-12 | Domein nog niet gekozen; bouwen eerst op gratis testadres van de hosting | Niet blokkerend |
| 2026-12-12 | Setmore Pro komt binnenkort. Eerst bouwen met prijzen uit een eigen databestand, API-koppeling later toevoegen als die werkt | Niet wachten op Pro; databestand is later makkelijk te vervangen door API-data |
| 2026-12-12 | Projectaanpak: Onderzoek & inspiratie → Inhoud & wireframes → Visueel ontwerp & brand kit ∥ Techniek & opzet → Bouwen (meerdere chats) → Testen & live → Overdracht. Details in `roadmap.md` | Content-first wireframes zijn beter te beoordelen; techniek hangt niet af van het ontwerp en kan parallel |
| 2026-12-12 | Concept-teksten (NL) worden geschreven in de wireframe-stap, niet in een aparte stap; EN-vertaling volgt bij het bouwen | Wireframes met echte tekst; minder chats |
| 2026-12-12 | Geen uitgebreid design system: "visueel ontwerp + brand kit" (tokens, fonts, ruitpatroon-SVG, kernonderdelen, Canva-kit). Componenten worden direct in code gebouwd | Kleine site (3 pagina's); de code is de bron voor componenten |
| 2026-12-12 | Wireframes en ontwerp als klikbare HTML-prototypes (artifacts) op 375px, geen Figma | Op de telefoon te openen via link, echt mobiel gedrag, opmaak herbruikbaar bij bouwen |
| 2026-12-12 | Eigenaar maakt haar Instagram-content in **Canva**; de brand kit wordt opgeleverd als Canva-kit (kleuren, fonts, logo, patroon) + templates | Ze kan de huisstijl zelf toepassen |
| 2026-12-12 | Eigenaar beoordeelt via de gebruiker, die de links op haar telefoon laat zien en de feedback meeneemt naar de volgende chat | Eenvoudig; geen accounts of tools voor haar nodig |
| 2026-12-12 | De bestaande WordPress-site op lashymeow.com is oud en wordt **voor nu genegeerd** (ook de Amelia-boekingen en de afwijkende policy daar). Bij livegang vervangt de nieuwe site hem | Wens eigenaar; Setmore en `policy.md` blijven leidend |
| 2026-12-12 | Domein wordt **lashymeow.com** (geregistreerd bij Hostinger) | Bestaat al en is van haar |
| 2026-12-20 | **Vormgevingsrichting: moodboard 6** (https://claude.ai/artifact/Ar5JEyQPGkANJYJ8kHmYM2, bron `moodboard/v6.html`). De opbouw van moodboard 4 (groot oog als eerste scherm, stijlkiezer met prijsregels, kapitalen met af en toe handschrift, verspringende foto's, dunne kaders, vaste boekbalk) in warme kleuren: cacaobruin `#3d2b25`, zand `#efe1d1`, crème `#f8f0e7`, poederroze `#f6d9d9` en één diepere roze `#b44a60` voor de boekknop en accenten. Foto's in kleur; hoeken licht afgerond (6px) | Vervangt de keuze voor moodboard 4: die voelde "net te hip" en te koud. Het is bij haar thuis in de woonkamer, dus de site moet persoonlijk en knus voelen |
| 2026-12-20 | **Letters:** Paytone One voor logo en koppen, Nunito Sans voor tekst, Caveat als handschriftaccent | Paytone One gekozen uit zes vergeleken lettertypes (Changa One, Pacifico, Lobster, Lilita One, Fugaz One, Paytone One) |
| 2026-12-20 | **Logo** is voorlopig alleen de naam in Paytone One. Een eigen beeldmerk volgt later; idee om uit te werken: een kat met dichte ogen en wimpers die op de letters zit, als vervanging van "ogen dicht" | Kat-schets in moodboard 6 was een goede richting, maar nog niet af |
| 2026-12-20 | Geen scroll-animaties | Wens gebruiker bij de gekozen richting |
| 2026-12-20 | Crème, donkerbruin, ruitpatroon en boog zijn **geen uitgangspunt** meer voor de site | Het eerste moodboard leunde daar te veel op; de gekozen richting gebruikt ze niet |
| 2026-12-20 | De **teksten** in moodboard 4 en 6 zijn niet goedgekeurd (o.a. "ogen dicht", "van dichtbij", "zo werkt het", stijlomschrijvingen) | Alleen de vormgeving is gekozen; teksten volgen in stap 4 |
| 2026-12-20 | *(Vervallen, zie onder)* Home opent met **kiezen en kosten** (versie Jouw set), met de geruststelling uit Eerste keer erin verwerkt | De meeste DM-vragen gaan over prijs, stijl en vrije plek. De gebruiker koppelde de keuze aan die vragen |
| 2026-12-20 | Sets staan overal in Emily's volgorde: One by one, Mega classics, Wet set, Anime, Custom, Butterfly, Light volume, Volume | Van natuurlijk naar vol, volgens de eigenaar |
| 2026-12-20 | Aanbetaling van €20 wordt nooit terugbetaald, ook niet bij op tijd annuleren. Geldt ook voor een consult, waarbij de set meteen gezet wordt | Antwoord eigenaar |
| 2026-12-20 | Geen sets van andere stylisten bijvullen, geen bottom lashes (voor nu) | Antwoord eigenaar |
| 2026-12-20 | Reviews van Ashley en Lisa mogen met voornaam op de site; KvK-nummer blijft een placeholder tot het er is | Antwoord eigenaar |
| 2026-12-20 | *(Vervangen, zie onder)* Home opent met **gevoel** (waarom mensen lashes nemen), daarna pas kiezen, prijs en boeken. De home wordt korter en visueel sterker | Ronde 3 was te veel informatie onder elkaar en riep geen gevoel op |
| 2026-12-20 | Header: burgermenu, logo in het midden, NL/EN rechtsboven. Het menu opent over het hele of halve scherm; geen losse paginalinks in de header | Het menu van ronde 3 was onduidelijk; de taalknop was goed |
| 2026-12-20 | Home krijgt een **logische, bekende opbouw** (kiezen, boeken, kennismaken, regels, waar en wanneer) in plaats van een eigen concept. De vijf concepten van ronde 4 vervallen; de katten (als blok, niet fullscreen) en het menu met grote woorden en alleen de pagina's gaan mee | Gebruiker: de concepten waren te creatief en te ingewikkeld voor een breed publiek |
| 2026-12-21 | Donkerroze (#b44a60) alleen voor de boekknoppen naar Setmore (vaste boekbalk, knop in de uitleg per set) en als klein accent in de katten. Overige knoppen (Prijs en uitleg, Boek een consult) in cacao; prijzen, handschrift, onderstrepingen en bolletjes in bruin. Het consultblok is zand; lichtroze blijft alleen in de glasgloed van de kaarten, de cijfers van de boekstappen en het menu | Het roze werd te vaak gebruikt; zo valt de boekknop meer op |
| 2026-12-21 | **Soft glass** (doorzichtig mat glas met een rand van licht) alleen rond de kaartjes in de hero. Op de vaste kop en de sluitknop van de uitleg per set geprobeerd en teruggedraaid | Gebruiker: toch niet |
| 2026-12-21 | Kaartjes in de hero: 290 × 262, het fotovak is ongeveer zo hoog als de foto's, zodat elke foto het vult zonder opvulling (Wet set is liggend en wordt aan de zijkanten bijgesneden). De naam van de set staat bovenin een glazen uitsparing (notch) die met holle hoeken in de rand overloopt; onderaan alleen de knop "Prijs en uitleg". Geen prijs op het kaartje | Ogen vielen eraf en zaten achter het label; prijs naast "Prijs en uitleg" was dubbelop |
| 2026-12-22 | Kop van de home: **"Mooi in elke oogopslag"** (NL) / **"Beauty in Every Blink"** (EN), met daaronder "10 minuten lopen vanaf Tilburg Centraal." / "10 minutes' walk from Tilburg Centraal." "Wimperextensions in Tilburg" blijft in de paginatitel en meta-omschrijving (zie `sitemap.md`) | Gebruiker: warmer en persoonlijker dan een zoekwoord als kop |
