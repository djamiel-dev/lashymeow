# Startprompt stap 7f-C: Stripe met iDEAL in de testomgeving

```
Lees CLAUDE.md, de docs die daarin staan en docs/booking-plan.md. Bouw daaruit alleen stap C: Stripe in de testomgeving, op main.

Doel: ik kan een hele boeking doorlopen met het echte betaalvak van Stripe en iDEAL, zonder echt geld. De agenda blijft nagemaakt.

Feedback van Emily en mij op het boekscherm: [invullen, of "geen"]
Testsleutels van Stripe: [staan in .dev.vars / heb ik nog niet]

- Heb ik nog geen testsleutels, leg me dan eerst stap voor stap uit hoe ik ze maak en waar ik ze neerzet. Alleen testsleutels, nooit in de repo of in deze chat. Maak zelf geen account aan.
- Vul precies in wat Payments in server/outside.ts vraagt, en PaymentForm in src/lib/booking/contract.ts. De regels in server/desk.ts hoeven niet te veranderen.
- Zoek de actuele documentatie van Stripe op. Betaalmethodes: iDEAL, kaart en Apple Pay.
- De webhook controleert de handtekening van Stripe en roept daarna alleen paymentChanged aan. Bedrag en boekingsnummer komen van de server.
- Geen naam, telefoon of e-mail naar Stripe, tenzij Stripe het echt nodig heeft. Leg het me dan eerst voor.
- Stripe wordt pas geladen bij de betaalstap, niet eerder op de site. Schrijf op wat Stripe plaatst (cookies, verzoeken), voor de privacyverklaring in stap D.
- De testbalk blijft, de testbank en het nagemaakte betaalvak gaan weg. De foutgevallen blijven uit te proberen, met de testbetalingen van Stripe.
- Tests: valse handtekening, dubbele webhook, webhook vóór en na terugkeer van de klant, annuleren terwijl er net betaald is, en iDEAL dat nog in behandeling is.
- Een build voor de echte site blijft geweigerd. Zet niets online zonder het mij te vragen; pushen naar main zet het op het testadres.

Klaar als: alle tests slagen, je de flow zelf in de browser hebt doorlopen met Stripe in testmodus (NL en EN, 375 en 320px, ook de foutgevallen), en check en build slagen. Laat me dan het resultaat zien, werk de docs bij en schrijf de prompt voor stap D.
```
