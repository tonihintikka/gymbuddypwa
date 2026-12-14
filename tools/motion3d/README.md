# GymTrackin 3D-esikatselu

Kokeilu toimii erillisenä HTML-sivuna. Julkaistu PWA käyttää edelleen [SVG-kuvia](../../src/features/exercise/guides/scenes.ts). Esikatselu käyttää samoja liiketunnisteita ja [suomenkielisiä ohjeita](../../src/features/exercise/guides/content.ts). Jos WebGL 2 puuttuu, sivu piirtää liikkeen vanhalla SVG-piirtäjällä. Mittasuhteiden säädöt koskevat vain 3D-mallia.

## Ajo

Aja komennot tästä kansiosta Nodella 22.12 tai uudemmalla.

```sh
npm ci
npm test
npm run build
```

Avaa `dist/gymtrack-3d.html` selaimessa. Tiedosto sisältää myös Three.js:n ja sen lisenssin. Tiedosto toimii paikallisesti ilman palvelinta. Git ohittaa `dist`-kansion.

Toimintatesti `npm run check:ui` tarvitsee lisäksi repon juuren Playwright-riippuvuuden, Google Chromen ja Playwrightin WebKitin. Voit asettaa `WEBKIT_EXECUTABLE`-muuttujan, jos WebKit on muualla. Testi estää HTTP- ja HTTPS-pyynnöt.

## Uuden liikkeen generointi

1. Etsi liiketunniste, tarkista liikkeen kuvaus ja tunnista väline sekä tukipisteet. Tarkista lähteestä, mitkä osat liikkuvat. Pyydä lisäkuva, jos laitteen rakenne jää epäselväksi.
2. Kopioi lähin vastaava tietue tiedostosta [moves.json](moves.json). Malli `goblet` pitää kuulan käsissä, `sled` liikuttaa kelkkaa suorilla kiskoilla ja `quadruped` ojentaa ristikkäiset raajat vuorotellen. Uusi liikerata tarvitsee uuden mallin. Pelkkä nimenmuutos ei muuta mekaniikkaa.
3. Käytä `id`-kentässä luettelon tunnistetta. `seconds` on koko kierroksen kesto sekunteina. `labels` nimeää alkuasennon, liikkeen, ääriasennon ja paluun. `focus` kertoo, mitä kuvasta kannattaa tarkastella. Kyykkyjen `stance` on nilkkojen väli metreinä, `toeOut` jalkaterän kulma asteina. `drop` ja `travel` ovat lähtömallin matkoja metreinä. `lean` ja `railAngle` mitataan pystysuunnasta asteina. Nämä ovat kuvan esimerkkiarvoja.
4. [Asentolaskenta](pose.mjs) ratkaisee polvet ja kyynärpäät kahden vakiopituisen osan avulla. [Piirtäjä](model.mjs) asettaa kappaleet nivelten välille. [Kamera](stage.mjs) näyttää saman asennon eri suunnista. [Nivelpisteet ja jalkaterien ääriviivat](overlay.mjs) projisoidaan tästä asennosta.
5. Aja testit ja tee uusi koonti. [Koonti](build.mjs) tarkistaa tunnetut kentät, arvorajat, yksilölliset tunnisteet ja vastaavuuden sovelluksen ohjeeseen ja välineeseen. Sovita myös liikevalikko, jos liikkeiden määrä muuttuu. Tarkista alku-, väli- ja loppuasento sivulta, edestä ja ylhäältä. Vertaa kahvojen, tukien ja nivelten paikkoja lähdeaineistoon.

## Mitä mitat kertovat

**Muuta mittoja** avaa viisi pituussäädintä ja näyttää nivelpisteet. Muuta esimerkiksi reiden pituutta samassa kyykyn vaiheessa. Pisteet kuvaavat mallin nivelten sijainteja. Luvut ovat esimerkkejä senttimetreinä, ja muutokset katoavat sivun latautuessa uudelleen.

Hahmon olkapäiden ja lantion leveydet sekä jalkaterien koko ovat vakioita. Sivukuvan 2D-pisteistä ei voi päätellä käyttäjän todellisia nivelkeskipisteitä. Esikatselu ei mittaa kehoa, arvioi tekniikkaa eikä suosittele laitesäätöjä. Hack-kyykyn laite on kaaviomainen. [Geometriatestit](check-poses.mjs) tarkistavat pituuksia ja kosketuspisteitä. Ne eivät tunnista kaikkia kappaleiden päällekkäisyyksiä.
