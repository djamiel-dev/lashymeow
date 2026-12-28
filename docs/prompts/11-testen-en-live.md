# Startprompt stap 8: testen en live

> Pas gebruiken als de gebruiker heeft gezegd dat we live gaan (besloten 28-12-2026).

```
We bouwen de website voor lashymeow. Lees eerst CLAUDE.md en de docs die daarin staan.

Deze chat: stap 8, testen en live zetten. Zie stap 8 in docs/roadmap.md en "Live op Hostinger" in docs/tech.md.

- Vraag me eerst wat er al klaar is: feedback van Emily op de Nederlandse en Engelse tekst, KvK-nummer, nieuwe openingstijden, Setmore Pro met Stripe, toegang tot Hostinger.
- Zoek alle invulvakken en stippellijnen ({{...}} en [[...]]) in src/i18n/ en geef me één lijst met wat Emily nog moet beantwoorden. Zolang die er staan gaat de site niet live.
- Loop met mij een testlijst door voor een echte iPhone en Android, vooral in de browser van Instagram: taalkeuze, taalwissel, boekknop, Setmore-links, WhatsApp.
- Controleer snelheid en toegankelijkheid met Lighthouse, in beide talen.
- Bereid het live zetten op Hostinger voor (GitHub Actions met SITE_LIVE=true, .htaccess met 404, caching en doorsturen van /policy/, /faq/ en /booking/).
- Zet niets live en haal de oude WordPress-site niet weg zonder mijn akkoord.
- Leg de checklist vast in docs/launch.md, werk de docs bij en schrijf de prompt voor stap 9.
```
