# Tee liikkeestä kuva tai animaatio

Anna agentille liikkeen kuvaus, väline ja lähde (esimerkiksi liikeluettelon tietue tai malliltaan tunnistettu laite). Pyydä näin:

> Lue tools/motion/README.md. Tee kuvauksesta liikeresepti lähimmän täsmäävän esimerkin pohjalta. Aja check ja generoi HTML-esikatselu sekä SVG liikkeen havainnollisimmasta vaiheesta. Jos liikkeelle ei löydy sopivaa mallia, kerro mikä malli tai laitetieto puuttuu.

Aja komennot repon juuresta. Tarvitset Noden. Työkalu toimii paikallisesti ilman pakettien asennusta.

1. Aja `node tools/motion/generate.mjs list`. Valitse malli vain, jos väline, liikesuunta ja tukipisteet täsmäävät. Esimerkiksi Pec Fly -malli kuvaa kahvojen sulkeutumista ylhäältä. Sitä ei voi nimetä rintaprässiksi. Jos valmistajan vivusto on epäselvä, pyydä kuva toisesta asennosta.
2. Kopioi vastaava tiedosto [examples](examples/)-kansiosta uudella nimellä. Säilytä kenttien nimet. Kirjoita title, cue ja source annetusta aineistosta. Valitse pose list-komennon kyseiselle mallille tarjoamista asennoista. Ensimmäisen vaiheen ms on 0. Muissa se on siirtymän kesto millisekunteina. Kaksi peräkkäistä samaa asentoa tekee pidon. Aika kuvaa esityksen rytmiä.
3. Tarkista ja piirrä. Korjaa tarkistimen nimeämä kenttä, jos komento epäonnistuu. Työkalu jättää olemassa olevan tulostiedoston koskematta.

```sh
node tools/motion/generate.mjs check tools/motion/examples/bodyweight-squat.json
node tools/motion/generate.mjs html tools/motion/examples/bodyweight-squat.json /tmp/kyykky.html
node tools/motion/generate.mjs svg tools/motion/examples/bodyweight-squat.json /tmp/kyykky.svg 2
```

SVG:n viimeinen numero valitsee vaiheen (ensimmäinen on 1). Avaa tulos ja vertaa aloitusta, liikkeen suuntaa ja tukipisteitä lähteeseen. Rakennetarkistin tunnistaa virheelliset kentät ja mahdottomat vaihenimet. Ihminen tarkistaa, että valittu malli kuvaa oikeaa liikettä. Uusi liiketyyppi tarvitsee oman mallin rigs.mjs-tiedostoon ja yhden tarkistetun esimerkin. Harjoitusohjeen julkaiseminen sovelluksessa on erillinen vaihe.

Kyykkymallien HTML-esikatselussa on sivu- ja yläkuva. Yläkuva havainnollistaa kantapäiden väliä ja jalkaterien suuntaa. Tee SVG samasta vaiheesta lisäämällä vaihevalinnan perään `top`. Asento on kaaviomainen. Agentti ei määritä käyttäjälle jalkojen ihanneleveyttä.

## Lisää ohje sovellukseen

Tee uusi liike ensin [3D-ohjeen](../motion3d/README.md) mukaan. Sama tunniste yhdistää tekstin, 3D-mallin, pikkukuvan ja SVG-varakuvan. Alla oleva goblet-kyykky on esimerkki alkuperäisestä käsin piirretystä SVG-kuvasta.

1. Etsi liikkeen pysyvä tunniste [liikeluettelosta](../../src/features/exercise/hooks/useExercises.ts). Kirjoita tai tarkista tekniikkaohje kentissä `description.fi` ja `description.en`. Tämä teksti näkyy ohjeen Huomioi-kohdassa.
2. Lisää samalla tunnisteella rivi [content.ts-tiedoston](../../src/features/exercise/guides/content.ts) `setup`-taulukkoon. Anna järjestyksessä liikkeen suomenkielinen nimi, lyhyt aloitus- ja suoritusohje suomeksi sekä sama ohje englanniksi. Englanninkielinen nimi tulee liikeluettelosta.
3. Luo uuden malliryhmän SVG-varakuva komennolla `node tools/motion3d/project.mjs`. Jos muokkaat käsin piirrettyä kuvaa, etsi tunniste [scenes.ts-tiedoston](../../src/features/exercise/guides/scenes.ts) `originals`-taulukosta. Valitse väline sekä alku- ja loppuasento. Sivukuvan koordinaattiparien järjestys on olkapää, lonkka, polvi, nilkka, kyynärpää ja käsi. Jos tarvitset uuden laitteen tai kuvakulman, lisää sille piirto tiedoston `picture`-funktioon. Tarkista lähteestä, mikä osa laitteesta liikkuu ja mikä pysyy paikallaan.
4. Tarkista [ohjeen avautuminen](../../wiki/exercise.md#opening-an-exercise-guide) päivän esikatselussa ja treenissä. Kuvallinen ohje edellyttää samaa tunnistetta taulukoissa `setup` ja `scenes`. Jos lisäät yläkuvan, lisää myös kuvakulman valinta [ohjeikkunaan](../../src/features/exercise/guides/guide.ts). Katso mallia goblet-kyykystä.

Jos pikkukuva ei lataudu, sen paikalla näkyy SVG-kuva. Jos kuvallinen ohje puuttuu kokonaan, treenin otsikossa näkyy käsipainokuvake. **Liikeohje** avaa kuvauksen, jos se on saatavilla käyttäjän kielellä. Muuten painike jää pois. Päivän esikatselusta saa auki vain kuvallisen ohjeen. Matalassa näkymässä otsikon kuva tai kuvake jää pois tilan säästämiseksi.

Voit päivittää ohjeen samalla liiketunnisteella ilman tietokantamigraatiota. Jos muutat myös valmiin ohjelman sisältöä, noudata [ohjelmamuutoksen migraatio-ohjetta](../../wiki/storage.md#changing-a-built-in-template).

Jos muokkaat 40+ -ohjelman liikeohjetta, päivitä myös sen erillinen 28 liikkeen SVG-esikatselu. Aja seuraavat komennot projektin juuresta.

```sh
node scripts/build-guide-preview.mjs
npm test
npm run build
node scripts/guide-acceptance.mjs
```

Viimeinen komento käyttää Playwrightin WebKitiä. Jos muutat ohjelman oletus- tai vaihtoehtoliikkeiden määrää, tarkista myös testin odottama määrä. Kokeile uutta ohjetta myös treenissä. Syötä paino ja toistot, avaa ohje, selaa liike loppuasentoon ja sulje ohje. Tarkista, että näet oikean välineen ja palaat samoihin sarjatietoihin.

Testaa koko luettelo [3D-ohjeen komennoilla](../motion3d/README.md#uuden-liikkeen-generointi). Erillinen 40+ -esikatselu kattaa vain kyseisen ohjelman liikkeet.
