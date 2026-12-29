# Branding

> **Gekozen richting (20-12-2026): [moodboard 6](https://claude.ai/artifact/Ar5JEyQPGkANJYJ8kHmYM2)**, bron `../moodboard/v6.html`.
> Cacaobruin `#3d2b25`, zand `#efe1d1`, crème `#f8f0e7`, poederroze `#f6d9d9`, één diepere roze `#b44a60`
> (boekknop en accenten; wit erop haalt contrast 5,1:1), foto's in kleur, knoppen helemaal rond, vakken en velden hoeken van 6px.
> Letters: Paytone One (logo en koppen), Nunito Sans (tekst), Caveat (handschriftaccent). Definitief in stap 5.
> Het voorstel onderaan (ruit, boog) is daarmee vervallen voor de site.
> **Logo (28-12-2026): "de m is de poes"**, in `logo/`: `logo-bruin.svg` (op licht), `logo-creme.svg` (op donker), `profielfoto.svg`.
> Op de site: `src/components/Logo.astro`. Nog open: hoe Instagram en Setmore aansluiten.

`huidig/` bevat voorbeelden van hoe ze nu communiceert (Instagram-posts en highlights, december 2026).
Dat is een **startpunt, geen vaste stijl**: doel van het project is ook meer consistentie.

## Analyse huidige stijl

**Wat al sterk is en blijft**
- **Kleur:** warm crème als achtergrond, donkerbruin als tekstkleur, zacht roze als accent. Rustig, verzorgd, herkenbaar.
- **Ruit-patroon** (roze/taupe/crème tartan) als band bovenaan de highlights. Onderscheidend en speels: kan een signatuur-element worden.
- **Rond/boog-logo** "LASHYMEOW" in een boog.
- **Elegante script-letter** voor titels ("Aftercare", "How to book").
- **Foto's:** consistente close-ups van één oog, warm licht, recht van voren. Ideaal voor een galerij/feed.
- **Toon:** persoonlijk ("ik", "je"), duidelijk, vriendelijk maar met duidelijke regels.

**Wat inconsistent is**
- **Te veel lettertypes**: ornamentele script, hoge serif-kapitalen, slab-serif koppen (story), Open Sans-achtig, Poppins-achtig, en een smalle vette cursief ("EVERYTHING YOU NEED TO KNOW..."). Zo'n 6 verschillende.
- **Twee stijlen naast elkaar**: strak-elegant (posts) vs. scrapbook (gescheurd ruitjespapier + roze, aftercare-lijst) vs. ruit-band (highlights).
- **Bruin en roze** variëren per ontwerp in tint.
- Setmore-pagina is **donker/zwart** en past niet bij de rest (aanpasbaar in Setmore-instellingen).

## Voorstel voor een consistent systeem (nog te kiezen)

| Onderdeel | Voorstel |
|---|---|
| Achtergrond | Crème (± `#FBF3E7`) |
| Tekst | Donkerbruin (± `#5A3520`) |
| Accent | Zacht roze (± `#EDB6C2`) + taupe uit het ruitpatroon |
| Koppen | Eén serif (bijv. Cormorant Garamond of Playfair Display) |
| Accentwoorden | Eén script, alleen groot en spaarzaam (bijv. titels als "Aftercare") |
| Lopende tekst | Eén goed leesbare sans (bijv. DM Sans of Poppins), belangrijk op mobiel |
| Patroon | Ruit als dunne band/rand (header, kaarten, footer) |
| Logo | Boog-logo, op te vragen als origineel bestand (liefst SVG/PNG transparant) |

Exacte kleuren en lettertypes kiezen we in fase 2 (moodboard). Dezelfde set kan ze dan ook gebruiken voor
Instagram-posts, highlights en de Setmore-pagina, zodat alles één geheel wordt.
