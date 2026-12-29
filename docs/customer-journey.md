# Customer journey (20-12-2026)

Waarom komt iemand op de site, wat houdt haar tegen en wat is de volgende stap? Dit stuurt de wireframes.
*Gezien* = zelf bekeken op Instagram en Setmore op 20-12-2026. *Aanname* = nog na te vragen bij de eigenaar.

## Kern
Instagram maakt dat iemand het **wil**. Setmore **regelt** het. Daartussen zit de twijfel, en dat is de plek van de site:

> Van "mooi, dat wil ik ook" naar "ik weet wat ik kies, wat het kost en wat er gaat gebeuren".

De site hoeft dus niet nog eens te bewijzen dat het werk mooi is, en hoeft de agenda niet na te doen. Foto's zijn er om te **kiezen**,
niet om te bladeren.

## De route nu (gezien)
| Stap | Wat iemand ziet | Waar het schuurt |
|---|---|---|
| **Instagram** | Close-ups, highlights Retention, Info en Price. Bio: "Read info before booking ↓" met een link naar Setmore | De info staat in highlights, maar de link gaat naar het boeken |
| **Setmore** | Engelstalig, donker, opent met een melding over €20 aanbetaling en "lees de policy in de IG-highlight" | Stuurt terug naar Instagram: een rondje. De melding noemt ook nog WhatsApp in plaats van Stripe |
| **Dienst kiezen** | 8 stijlnamen en Extra, dichtgeklapt. Foto's van 48 px, uitleg achter "Details" | Je moet al weten wat "wet set" of "light volume" is |
| **Agenda** | Eerste vrije plek 1 januari, in januari een stuk of acht dagen | Wie nog twijfelt, stelt uit |
| **Na boeken** | Adres volgt persoonlijk | De straat staat nu openbaar op Setmore, terwijl de policy zegt dat je het adres later krijgt |

## Wie komt er, en wat is haar volgende stap
| Bezoeker | Weet al | Mist nog | Volgende stap |
|---|---|---|---|
| **1. Overweger via Instagram** (belangrijkste) | Het werk is mooi | Welke stijl, wat het echt kost, hoe het gaat, of het goed voelt | Stijl kiezen, dan de agenda met die stijl al klaar |
| **2. Zoeker via Google** | Wat ze zoekt, in Tilburg | Bewijs, prijs, locatie | Zelfde, maar foto, prijs, stad en beoordeling moeten in het eerste scherm staan |
| **3. Vaste klant** | Alles | Niets | Bijvullen: stijl en week kiezen, direct de agenda in |
| **4. Nog niet zover** | Ze wil iets | Durft nog niet te kiezen | Foto appen, of boeken zonder stijl te kiezen (consult) |

## De drempels, op volgorde
| # | Wat ze denkt | Wat de site doet |
|---|---|---|
| 1 | "Welke moet ik hebben?" | Keuze in gewone taal: **van natuurlijk naar heel vol**, met foto per stijl. Vaknaam pas daarna |
| 2 | "Wat kost het me echt?" | Eén overzicht: nu €20, na afloop de rest, en wat bijvullen kost |
| 3 | "Is zij goed en aardig?" | Reviews op de plek van de twijfel, niet in een los blok onderaan |
| 4 | "Ik ga alleen naar een onbekend huis" | Uitleggen waarom het adres later komt, en van wie je bericht krijgt |
| 5 | "Ben ik die €20 kwijt als er iets tussenkomt?" | Eerlijk antwoord. De regel zelf is nu dubbelzinnig, zie vragen |
| 6 | "Wat gebeurt er als ik op boeken tik?" | Knop heet **Bekijk vrije tijden**, met eronder wat er op Setmore al klaarstaat |
| 7 | "Ik weet het nog niet" | Kleinere stap: foto appen, of boeken zonder te kiezen |

Drempel 1 tot en met 4 zijn aannames op basis van haar kanalen, reviews en policy. Welke het zwaarst weegt, weet zij: **wat vragen mensen in haar DM?**

## Wat dit betekent voor de wireframes
- **Lookbook vervalt.** Dat doet Instagram al.
- **Kiezer** was te veel een tweede Setmore: je moest de stijlnamen al kennen. Het kiezen blijft, maar begint bij het resultaat.
- **Vraag maar** beantwoordde alles even zwaar en leidde nergens naartoe. De antwoorden staan nu op de plek waar de twijfel opkomt.
- Twee nieuwe versies met dezelfde bouwstenen, maar een andere opening:
  - **Jouw set**: opent met drempel 1 en 2 (kiezen en kosten).
  - **Eerste keer**: opent met drempel 3 en 4 (vertrouwen).
- Krijgt ze vooral "welke moet ik nemen?" en "wat kost het?", dan Jouw set. Krijgt ze vooral "hoe gaat het?" en "waar is het?", dan Eerste keer.

## Links naar Setmore (getest)
`https://lashymeow.setmore.com/book?step=time-slot&products=<dienst-id>&type=service&staff=<id>&staffSelected=true` opent direct de agenda
met de dienst gekozen. Werkt nu al, zonder Pro. De id's staan in `wireframes/inhoud.js`. Het is geen gedocumenteerd formaat: elke link
testen voor livegang, en terugvallen op de gewone boekingspagina.

## Buiten de site aanpassen
1. **Instagram-bio** naar de site laten wijzen in plaats van Setmore, zodra die live is.
2. **Setmore-melding**: policy-link naar de site, en de WhatsApp-tekst weg zodra Stripe werkt.
3. **Straatnaam** van de openbare Setmore-pagina halen.
4. Setmore op Nederlands en in de nieuwe stijl, zodat de overstap niet als een andere wereld voelt.
5. Ontbrekend op Setmore: foto bij Anime lashes, uitleg bij Volume en Butterfly set.

## Waaraan we merken dat het werkt
Boekingen van nieuwe klanten, het aantal dezelfde DM-vragen, en tikken op "Bekijk vrije tijden" per stijl (als er cookieloze statistiek komt, stap 6).

## Antwoorden van Emily en wat we ermee doen (20-12-2026)
Dit vervangt de keuze tussen twee versies hierboven: het wordt Jouw set, met de geruststelling erin.

| DM-vraag | Op de site |
|---|---|
| Kan ik een afspraak maken? | Knop "Vrije tijden" altijd in beeld, en "Een DM is niet nodig" |
| Hoeveel kost het? | Per set: nu, na afloop en bijvullen |
| Doe je ook stijl X? | Alle acht sets in beeld, met "een andere stijl zet ik niet" |
| Wanneer heb je plek? | Knop opent de agenda |
| Laat je het weten als er iets vrijkomt? | "App me wanneer je kunt", met de stijl ingevuld (voorstel, kost haar nog steeds tijd) |
| Welke krullen en lengtes? | Eigen vraag op Info; krullen staan erop, lengtes moeten nog komen |
| Welke set is dit? | Vergelijken met de acht foto's. Op Instagram: naam van de set in elk bijschrift |

De vraag "kan ik een afspraak maken?" ondanks de boekingslink laat zien dat die link niet opvalt of niet uitnodigt.
