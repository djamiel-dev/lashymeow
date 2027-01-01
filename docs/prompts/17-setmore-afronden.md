# Startprompt stap 7f-E, deel 2: Setmore afronden

```
Lees CLAUDE.md, de docs die daarin staan, docs/open-vragen.md en docs/booking-plan.md ("Zo zit Setmore in elkaar").

Doel: stap E afmaken. De aansluiting is gebouwd en één hele boeking is gelukt (1-1-2027), maar staat standaard uit.

Mijn antwoorden op docs/open-vragen.md: [invullen, of "loop ze met me door"]

Te doen:
1. Verwerk mijn antwoorden in de code en de docs, en vink ze af in open-vragen.md.
2. Melding aan Emily na drie mislukte pogingen: voorstel is gratis mailen via Cloudflare, zie deel B van docs/launch.md.
   Kan pas echt getest worden als het domein bij Cloudflare staat en Emily haar Gmail heeft bevestigd. Leg me de aanpak voor voordat je bouwt.
3. Teksten uit booking-plan.md bij "De teksten (stap D)": de bevestiging per e-mail is getest en mag erin, NL en EN. Herinneringen niet, die zijn niet getest.
   Werk ook de regel over Setmore in de privacyverklaring bij, in NL en EN.
4. Test een vaste klant die opnieuw boekt, in de echte agenda. Vraag me dat eerst.

Let op:
- Er is geen testomgeving bij Setmore. Vraag mij vóór elke schrijfactie, ruim alles op en raak nooit afspraken van echte klanten aan.
  Zet geen klantgegevens of sleutels in de chat, de log of de repo.
- `npm run dev:setmore` gebruikt de echte agenda. Zet CALENDAR=setmore nooit aan op het testadres.
- Stripe blijft in testmodus tot ik zeg dat we live gaan.

Klaar als: de vragen zijn verwerkt, check, test en build slagen, de docs zijn bijgewerkt en er een prompt is voor stap F.
```
