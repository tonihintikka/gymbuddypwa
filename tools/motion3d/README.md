# GymTrackin 3D-esikatselu

Sovellus ja erillinen esikatselu käyttävät samoja [malleja](moves.json), liiketunnisteita ja [ohjeita](../../src/features/exercise/guides/content.ts). Kaikilla 40+ -ohjelman oletusliikkeillä ja vaihtoehdoilla on 3D-malli. [Sovelluksen katselin](player.mjs) käynnistyy, kun käyttäjä avaa ohjeen. Jos WebGL 2 puuttuu, ohje käyttää [SVG-animaatiota](../../src/features/exercise/guides/scenes.ts).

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
5. Aja testit ja tee uusi koonti. [Koonti](build.mjs) tarkistaa tunnetut kentät, arvorajat, yksilölliset tunnisteet ja vastaavuuden sovelluksen ohjeeseen ja välineeseen. Tarkista alku-, väli- ja loppuasento sivulta, edestä ja ylhäältä. Vertaa kahvojen, tukien ja nivelten paikkoja lähdeaineistoon.
6. Lisää uudet liikeradat tiedostoon [exercises.mjs](exercises.mjs) ja sido laitteen liikkuvat osat samoihin pisteisiin tiedostossa [equipment.mjs](equipment.mjs). Tarkista kosketuspisteet [testeissä](check-poses.mjs). Päivitä myös [SVG-versio](../motion/README.md).
7. Luo pikkukuvat ja tarkista sovellus repon juuresta. Ensimmäinen komento käyttää paikallista Chromea ja tallentaa kuvakartan annettuun tiedostoon. Tarkista rajaukset ja lisää muuttuneet WebP-kuvat versionhallintaan.

```sh
node scripts/motion-thumbnails.mjs /tmp/gymtrack-40plus.png
npm run build
node scripts/guides-3d-acceptance.mjs
```

Otsikon pysäytyskuvassa on mallin oletusmitat. Avaa sama ohje napauttamalla kuvaa tai Liikeohje-painiketta. Esikatselussa liike valitaan vierittämällä yläreunan liikevalikkoa sivusuunnassa.

## Nivelkulmien tarkistus

Aja repon juuresta `npm run check:motion`. Esikatselun ja sovelluksen koonti sekä pikkukuvien luonti pysähtyvät, jos [tarkistus](limits.mjs) havaitsee virheen. Se käy läpi 101 kohtaa koko toistosta oletusmitoilla ja viiden mittasäätimen kaikilla 32 ääriarvoyhdistelmällä.

- Kun jalka liikkuu vapaasti, laske jalkaterän kulma säärestä kutsulla `footPitch(K,A)`. Silloin jalkapohja pysyy kohtisuorassa sääreen nähden myös polven ojentuessa. Kolmas argumentti on poikkeama radiaaneina. Jos jalka on levyllä, käytä levyn kulmaa ja tarkista kantapään ja päkiän kosketus.
- Anna `handAngle` suhteessa kyynärvarteen. Nolla pitää ranteen suorana. Konttausasennossa avoimelle tukikämmenelle on oma raja.
- Jos tarkistus pysähtyy, katso virheilmoituksesta liiketunniste, toiston vaihe prosentteina ja mitat. Nivelvirhe kertoo myös puolen, kulman ja rajat asteina. Korjaa liikerata tai laitteen asento ja tarkista tukipisteet uudelleen. Pelkkä kulman pakottaminen rajalle voi irrottaa käden kahvasta tai jalan levystä.
- Rajat koskevat näitä malleja. Polven taipumissuunta tarkistetaan sivulta. Kyynärpään suunta tarkistetaan hauiskäännössä ja taljapunnerruksessa, joissa taivutustaso tunnetaan. Muissa liikkeissä tarkistetaan kyynärpään kulman suuruus. Jos lisäät esimerkiksi sivulle suuntautuvan potkun, määritä sille sopiva taivutustaso ja lisää testi myös virheelliselle asennolle.

Tarkista kuvasta vielä liikesuunta ja se, etteivät raajat kulje vartalon tai laitteen läpi. Mallin rajat eivät kerro käyttäjän liikkuvuudesta.

## Mitä mitat kertovat

Sovelluksessa kohta **Nivelpisteet ja mittasuhteet** avaa mittasäätimet. Esikatselussa **Muuta mittoja** avaa viisi pituussäädintä ja näyttää nivelpisteet. Muuta esimerkiksi reiden pituutta samassa kyykyn vaiheessa. Pisteet kuvaavat mallin nivelten sijainteja. Luvut ovat esimerkkejä senttimetreinä, ja muutokset katoavat sivun latautuessa uudelleen.

Hahmon olkapäiden ja lantion leveydet sekä jalkaterien koko ovat vakioita. Sivukuvan 2D-pisteistä ei voi päätellä käyttäjän todellisia nivelkeskipisteitä. Esikatselu ei mittaa kehoa, arvioi tekniikkaa eikä suosittele laitesäätöjä. Hack-kyykyn laite on kaaviomainen. [Geometriatestit](check-poses.mjs) tarkistavat pituuksia ja kosketuspisteitä. Ne eivät tunnista kaikkia kappaleiden päällekkäisyyksiä.
