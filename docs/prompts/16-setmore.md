# Startprompt stap 7f-E: Setmore aansluiten

```
Lees CLAUDE.md, de docs die daarin staan en docs/booking-plan.md. Doe daaruit alleen stap E: Setmore, op main.

Doel: de nagemaakte agenda is vervangen door de echte van Setmore. Een betaalde boeking staat vanzelf in Emily's agenda.

API-toegang: ja (beta, 31-12-2026). De refresh token staat als SETMORE_REFRESH_TOKEN in .dev.vars; vóór livegang vervangen, want hij stond in een chat.
Antwoord van api@setmore.com over bevestigingen, herinneringen en dubbele boekingen: [invullen, of "nog niets"]
Moment waarop we met Emily erbij in haar echte agenda mogen testen: [invullen]
Tijd tussen twee afspraken: per dienst uit Setmore (buffer.after). Klopt 0 minuten na de meeste nieuwe sets: [ja / nee, van Emily]
Feedback van Emily op de teksten van stap D: [invullen, of "geen"]
Staan de sleutels en de webhook van Stripe op het testadres: [ja / nee]

- Is er nog geen API-toegang, stop dan en zeg me wat Emily moet regelen. Bouw niets op aannames.
- De refresh token van Setmore staat alleen in .dev.vars en bij Cloudflare, nooit in de repo of in deze chat.
- Het lezen is al getest op 31-12-2026, zie "Uitkomst van de test die alleen leest" in booking-plan.md.
- De proef in de echte agenda is gedaan op 1-1-2027, zie "Uitkomst van de proef" in booking-plan.md. Alleen herinneringen zijn nog niet getest.
- Is er nog een test nodig, doe die dan met eigen testgegevens. Er is geen testomgeving: alles gebeurt in haar echte agenda.
  Vraag mij vóór elke schrijfactie, noteer wat je aanmaakt en ruim het op. Raak nooit afspraken van echte klanten aan.
  Zet namen of gegevens van klanten niet in de chat, de log of de repo.
- Leg mij de uitkomst van de proef voor voordat je aansluit.
- Vul daarna Calendar in server/outside.ts in. De regels in server/desk.ts hoeven niet te veranderen.
  Elke aanroep moet veilig te herhalen zijn: zoek eerst op ons boekingsnummer voordat je opnieuw een afspraak maakt.
- Voorkom dubbele klanten: bouw "Klanten herkennen" uit booking-plan.md, met een test voor elke regel uit de tabel. Vraag eerst of Emily de bestaande dubbele klanten heeft samengevoegd.
- Setmore weigert geen dubbele boeking (getest): onze server moet dat zelf tegenhouden.
- De melding aan Emily na drie mislukte pogingen bestaat nog niet. Leg me voor hoe we die mail versturen voordat je iets bouwt.
- Teksten: zet de zinnen uit booking-plan.md bij "De teksten (stap D)" er pas in als getest is dat Setmore de bevestiging en herinnering echt verstuurt.
  Werk ook de regel over Setmore in de privacyverklaring bij, in NL en EN.
- TEST in src/lib/booking/rules.ts regelt nu de testbalk, de testsleutels van Stripe én de geweigerde build. Haal die uit elkaar:
  met een echte agenda moet Stripe in testmodus blijven tot ik zeg dat we live gaan, en zonder echte sleutels blijft een build voor de echte site geweigerd.
- Tests: storing bij Setmore, dezelfde afspraak twee keer, blok weg na verlopen, en een verlopen token.
- Er kunnen andere sessies in dezelfde map werken: leg alleen je eigen wijzigingen vast.
- Zet niets online zonder het mij te vragen; pushen naar main zet het op het testadres.

Klaar als: de proef is uitgewerkt in booking-plan.md, een testboeking met Stripe in testmodus in de echte agenda verschijnt en weer is opgeruimd,
en check, test en build slagen. Laat me dan het resultaat zien, werk de docs bij en schrijf de prompt voor stap F.
```
