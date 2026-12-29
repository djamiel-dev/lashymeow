# Startprompt stap 7f-B: server voor het boekscherm

```
Lees CLAUDE.md, de docs die daarin staan en docs/booking-plan.md. Bouw daaruit alleen stap B: de server, verder op de branch own-booking-screen.

Doel: het boekscherm praat met onze eigen server in plaats van met de nagemaakte versie in de browser. Agenda en betaling blijven nagemaakt, maar nu aan de kant van de server, zodat Setmore en Stripe er later in passen.

Feedback van Emily en mij op het boekscherm: [invullen, of "geen"]

- Bouw precies wat src/lib/booking/contract.ts vraagt. Het scherm zelf hoeft niet te veranderen.
- Cloudflare Worker met één Durable Object, zoals in het bouwplan. De statische site blijft werken zoals nu.
- Duur, bedrag en regels komen uit onze eigen data, nooit uit de browser. Controleer alles wat binnenkomt.
- Volgorde bij te laat betalen: eerst de betaling annuleren, dan pas de tijd vrijgeven. Blijkt er toch betaald, dan komt de afspraak er gewoon.
- Klantgegevens alleen bewaren zolang de boeking loopt, en nooit in logs of in een antwoord aan de browser.
- Tests voor elk geval onder "Als het misgaat", plus: twee mensen kiezen tegelijk dezelfde tijd, en iemand kiest een andere tijd terwijl de eerste nog vaststaat.
- De testbalk blijft in beeld en de foutgevallen blijven uit te proberen. Een build voor de echte site blijft geweigerd.
- Zet niets online en maak geen accounts of sleutels aan zonder het mij te vragen.

Klaar als: alle tests slagen, je de flow zelf in de browser hebt doorlopen met de server lokaal aan (NL en EN, 375 en 320px, ook de foutgevallen), en check en build slagen. Laat me dan het resultaat zien, werk de docs bij en schrijf de prompt voor stap C.
```
