# Liikeohjeiden 3D-kokeilu

## Tavoite

Nykyinen [piirtäjä](../../src/features/exercise/guides/scenes.ts) käyttää sivukuvan pistepareja. Ne eivät määrää raajojen syvyyttä tai takaa samaa luun pituutta eri asennoissa. Kokeessa agentti valitsee liiketunnisteelle mallin, liikeradan parametrit ja vaiheiden kestot. Yhteinen nivelmalli ratkaisee asennon. Näkymä ja liukusäädin käyttävät samaa asentoa.

## Hyväksymisehdot

- Goblet-kyykyn jalat pysyvät alustalla ja molemmat kädet kahvassa. Kyykkyä voi tarkastella ylhäältä.
- Hack-kyykyn selkätuki ja hartiatuet kulkevat kelkan mukana samaa kiskoa. Jalkalevy pysyy paikallaan. Laite on periaatekuva.
- Bird dogissa vastakkainen käsi ja jalka ojentuvat ja puoli vaihtuu. Tukikäsi ja tukipolvi pysyvät paikallaan.
- Käyttäjä voi muuttaa viiden kehonosan pituuksia ja tarkastella samaa liikevaihetta uusilla mitoilla. Muutokset säilyvät vain esikatselun muistissa. Kyseessä on mittasuhdemalli, joka ei mittaa nivelkeskipisteitä eikä arvioi käyttäjän tekniikkaa.
- Pysäytys, liikkeen selaus, kuvan kierto ja valmiit kuvakulmat toimivat puhelimen kokoisessa näkymässä. Jos 3D ei toimi, käytä sovelluksen SVG-ohjetta.
- Esikatselun voi avata ilman verkkoyhteyttä. Kokeilu ei muuta treenilokia, tietokantaa tai julkaistavan sovelluksen riippuvuuksia.

## Kokeilun tulos 14.12.2026

[Esikatselun käyttö ja generointi](../../tools/motion3d/README.md) kuvaa erillisen kokeilun. Asentojen laskenta tarkistettiin 33 mittayhdistelmällä. Selainkokeet ajettiin Chromessa ja WebKitissä. Kokeilua ei liitetty treeninäkymään.
