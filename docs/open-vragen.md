# Open vragen (bijgewerkt op 1-1-2027)

Alles wat nog beantwoord of besloten moet worden, op één plek. Zet een antwoord achter de vraag en vink hem af.
Beslissingen gaan daarna naar [decisions.md](decisions.md). Verder werken: startprompt [prompts/17-setmore-afronden.md](prompts/17-setmore-afronden.md).

## Eerst: nodig om het boeken af te maken
**Gebruiker, over de testboekingen van 1-1-2027 in Setmore**
- [ ] Stond de notitie in de bevestigingsmail ("€20 aanbetaald via de website…", "Extra: …")? Zo ja, dan moeten opmerkingen die alleen voor Emily zijn ergens anders komen, zoals "heeft ook een afspraak op …".
- [ ] In welke taal was die mail? De site is NL en EN.
- [ ] Stond Emily's adres erin? De site belooft dat zij het adres zelf via WhatsApp stuurt.
- [ ] Kwam er een annuleringsmail na het opruimen?
- [ ] **Waarmee mailen we Emily** als iemand betaald heeft maar de afspraak niet in haar agenda komt? Moet er vóór livegang zijn. Nu staat het alleen in de log. Voorstel: een paar gratis maildiensten vergelijken, dan kiezen.
- [ ] Mag er nog een test in de echte agenda met een **vaste klant die opnieuw boekt**? Dat was Emily's belangrijkste klacht en is alleen met een nagespeelde Setmore getest.

**Emily, over haar agenda**
- [ ] Hoe ver vooruit mogen klanten boeken? Onze site: 8 weken. Haar Setmore-pagina: ongeveer een maand.
- [ ] Klopt 0 minuten rust na de meeste nieuwe sets? In Setmore staat: Butterfly 15, bijvullen meestal 10 (anime en volume week 3: 0), verwijderen 5, consult 0. Onze site neemt dit over.
- [ ] Was de notitie bij de testafspraak duidelijk genoeg?
- [ ] Heeft ze een Google Agenda aan Setmore gekoppeld? Niet bekend of onze site die afspraken ziet.
- [ ] Wil ze herinneringen, en staan die aan in Setmore? Niet getest, dus de site belooft ze niet.

**Emily, over de regels**
- [x] Tot welke dag is het week 2, en vanaf wanneer week 3? Tot en met dag 14 week 2, tot en met dag 21 week 3 (gebruiker, 1-1-2027). De site controleert het.
- [ ] Gaat de €20 mee als iemand op tijd verzet?
- [ ] Komt een consult altijd uit op de prijs van een gewone set (€45 tot €60)?

## Te doen in Setmore, Stripe en Cloudflare
- [x] **Gebruiker:** de drie sleutels van Stripe en de webhook instellen voor het testadres (1-1-2027). Vastzetten en het betaalvak werken.
- [x] **Gebruiker:** één testbetaling op het testadres, en in Stripe kijken of de webhook aankomt (1-1-2027, gelukt).
- [ ] **Emily:** straatnaam van haar openbare Setmore-pagina halen (huisadres).
- [ ] **Emily:** bestaande dubbele klanten samenvoegen. Pas dan herkent onze server vaste klanten goed.
- [ ] **Emily:** nieuwe Setmore-sleutel aanvragen bij api@setmore.com, vóór livegang. De huidige stond in een chat.
- [ ] **Gebruiker:** oude testsleutels van Stripe vervangen (stonden ook in een chat): de nieuwe beperkte sleutel in `.dev.vars` zetten, daarna de oude in Stripe verwijderen.
- [ ] **Gebruiker:** testadres aanmelden bij Stripe voor Apple Pay, daarna testen op een echte iPhone.

## Teksten nakijken
**Emily**
- [ ] KvK-nummer en e-mailadres goed, en leest ze die mail?
- [ ] Hoe lang bewaart ze afspraken en berichten?
- [ ] Kloppen de zinnen met een stippellijn op de site? Foto's in de privacyverklaring, set van een andere stylist, en de omschrijvingen van Butterfly, Light volume en Volume.
- [ ] Alle teksten nalezen (herschreven op 1-1-2027), vooral de home, "Over lashymeow" en de huisregels. Wat klopte er eerst niet?

**Deskundige**
- [ ] Mag de onzichtbare robotcontrole van Stripe zonder toestemming?
- [ ] Is een apart vinkje nodig als iemand een allergie in de opmerking zet (gezondheidsgegeven)?
- [ ] Zijn er verwerkersovereenkomsten nodig met Cloudflare en Setmore?
- [ ] Mag de aanbetaling gehouden worden als iemand op tijd annuleert?

## Voor de inhoud van de site (niet dringend)
**Emily**
- [ ] Hoe lang blijft een set gemiddeld zitten, en hoe verloopt een afspraak?
- [ ] Hoe werkt ze schoon, en wat mag daarover op de site?
- [ ] Foto per set van een open oog, zelfde afstand en licht. Vooral One by one en Volume ontbreken.
- [ ] Lengtes in mm, en in welke maand ze begonnen is.
- [ ] Nieuwe openingstijden, vóór livegang.
- [ ] Welke Instagram-posts mogen op de site? Daar #bookwithsetmore onder zetten.

**Gebruiker**
- [ ] Welke voorstellen uit [ux-review.md](ux-review.md) (punt 8 en verder) bouwen we? Die zijn nog niet besloten.
- [ ] Moet de site een eigen ontwerp krijgen voor een computer? Nu één kolom van 430px.

De rest van het werk zonder open vraag staat in [roadmap.md](roadmap.md).
