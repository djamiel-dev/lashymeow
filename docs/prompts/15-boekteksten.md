# Startprompt stap 7f-D: teksten rond boeken en betalen

```
Lees CLAUDE.md, de docs die daarin staan en docs/booking-plan.md. Doe daaruit alleen stap D: de teksten, op main.

Doel: policy, privacyverklaring en bevestiging kloppen met het eigen boekscherm en Stripe, in het Nederlands en Engels.

Feedback van Emily en mij op boeken en betalen: [invullen, of "geen"]
Staan de sleutels en de webhook op het testadres: [ja / nee]
KvK-nummer en e-mailadres voor op de site: [invullen, of "nog niet"]

- Privacyverklaring: boeken gaat via ons eigen scherm, niet meer via Setmore in een iframe. Beschrijf wat wij bewaren en hoe lang, en wat Stripe krijgt en plaatst.
  De feiten staan in docs/booking-plan.md: bij "Zo zit Stripe in elkaar", "Zo zit de server in elkaar" (EU-opslag, tot 30 dagen terug te zetten) en "Zo zit het boekscherm in elkaar" (wat in het tabblad blijft staan).
- "De site plaatst zelf geen cookies" klopt niet meer vanaf de betaalstap. Zoek op of voor de cookies van Stripe toestemming nodig is, en leg mij voor wat je vindt voordat je iets bouwt.
- Policy: waar nog staat dat de aanbetaling via Setmore loopt, aanpassen. De regels zelf (€20, niet restitueerbaar, 24 uur) niet veranderen.
- Bevestiging: loop de teksten in src/i18n/nl/booking.json en en/booking.json na, ook de foutmeldingen. De knop zegt "Je gaat naar je bank", ook bij een kaart: klopt dat?
- Setmore is nog niet aangesloten. Beloof dus nog geen bevestiging per mail of herinnering, en noteer welke zin er in stap E bij moet.
- Verzin niets: wat Emily moet aanleveren of controleren krijgt {{vak}} of [[stippellijn]], zoals in docs/tech.md staat.
- Je bent geen jurist: zet erbij wat Emily of een deskundige moet nakijken.
- Een build voor de echte site blijft geweigerd. Zet niets online zonder het mij te vragen; pushen naar main zet het op het testadres.

Klaar als: alle teksten in NL en EN hetzelfde zeggen, je ze op 375 en 320px hebt bekeken, en check, test en build slagen. Laat me dan de gewijzigde teksten zien, werk de docs bij en schrijf de prompt voor stap E.
```
