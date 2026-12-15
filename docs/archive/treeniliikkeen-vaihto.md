# Liikkeen vaihto ja ohje kesken treenin

> Arkistoitu suunnitelma. Liikkeen vaihto kuuluu nyt [treeninäkymään](../../wiki/workout-flow.md#using-other-equipment). [HTML-esikatselu](../treeniliikkeen-vaihto.html) on edelleen käytössä liikeohjeiden testauksessa.

Suunnitteluluonnos 14.12.2026. [Kokeile yhden treenirivin prototyyppiä](../treeniliikkeen-vaihto.html). Käyttöliittymäehdotus on suomeksi. Toteutuksessa tekstit sovitetaan sovelluksen kieleen.

## Näkymä

Liikkeen nimi → Liikeohje / Vaihda liike → tavoitteet, päivän huomio, edellisen treenin sarjat ja mahdollinen painoehdotus → paino ja toistot → Kirjaa sarja → toistovara ja merkinnät → kirjatut sarjat. Luonnos käyttää sovelluksen omia tyylejä tiedostoista `src/index.css`, `src/App.css` ja `Workout.css`. Myös uudet painikkeet käyttävät GymTrackin toissijaisten toimintojen tyyliä.

Liikeohje ja Vaihda liike ovat samanarvoisia painikkeita. [Applen painikeohje](https://developer.apple.com/design/human-interface-guidelines/buttons) suosittelee vähintään 44 × 44 pisteen osuma-aluetta. PWA:n luonnoksessa koko näkyvä painike ottaa kosketuksen vastaan. Sen vähimmäiskorkeus on 48 CSS-pikseliä, vähimmäisleveys 44 ja painikkeiden väli 10. Jos teksti suurenee eikä rivi riitä, painikkeet siirtyvät allekkain. Kirjaa sarja säilyy ensisijaisena toimintona.

## Vaihto

1. **Vaihda liike** kuuluu liikkeen otsikon alle. Ensimmäisenä näytetään ohjelman vaihtoehdot. Haku kattaa myös muun oman liikeluettelon, vaikka ohjelmalle ei olisi asetettu vaihtoehtoja. Luonnoksen luettelo kattaa 40+ -ohjelman kaikki 28 liikettä vaihtoehtoineen sekä kaksi aiempaa esimerkkiä.
2. Valinta koskee tämän treenin jäljellä olevia sarjoja. Ennen ensimmäistä kirjausta vaihto muuttaa tyhjän liikkeen. Yhden tai useamman kirjauksen jälkeen vanhat sarjat jäävät tehdylle liikkeelle ja seuraava sarja saa uuden liikkeen tunnisteen. Rivin tavoite, Lower B:n Hack Squatissa kaksi sarjaa, lasketaan kaikkien vaihtojen yli. Vaihto takaisin on tavallinen valinta.
3. Keskeneräinen syöte säilytetään treenirivin ja liiketunnuksen mukaan. Uusi liike avautuu omalla luonnoksellaan tai tyhjänä. Näin laitteesta syötetty paino ei siirry automaattisesti käsipainoliikkeelle. Peruminen palauttaa samaan lomakkeeseen. Pysyvä ohjelman oletuksen muutos tehdään päivän muokkauksessa.

## Ohje

**Liikeohje** avaa dialogin valitusta liikkeestä. Ensin pysäytyskuva ja yksi suoritusvihje, animaatio käynnistyy käyttäjän pyynnöstä. Jos hyväksyttyä kuvaa ei ole, käytetään liikkeen kuvausta. Jos tekstiä tai kuvaa ei ole, jätetään ohjepainike pois. Kyykyn ohjeessa voi vaihtaa sivukuvasta yläkuvaan samassa liikevaiheessa. Sivukuva näyttää syvyyden, yläkuva kantapäiden välin ja jalkaterien suunnan. Sulkeminen palauttaa kohdistuksen avauspainikkeeseen. Sarjalomake pysyy asennettuna dialogin alla. Päivän esikatselussa voidaan käyttää samaa ohjetta valitulle vaihtoehdolle.

## Sovitus nykyiseen sovellukseen

[AlternativePicker](../../src/features/workout/components/AlternativePicker.tsx) piiloutuu, kun tunnettuja vaihtoehtoja ei ole. [useWorkout](../../src/features/workout/hooks/useWorkout.ts) edellyttää ohjelmariviä ja hyväksyy vain oletuksen tai rivin vaihtoehdon. Nykyinen logiikka osaa jo jakaa kirjaukset eri liikkeille. Tämä selittää yhden rajoituksen. Käyttäjän iPhone-havaintoa ei ole toistettu.

Toteutuksessa siirrä valinta nykyisen liikkeen [otsikon](../../src/features/workout/components/ExerciseView.tsx) yhteyteen. Hae ohje toteutuneella exerciseId:llä. Laajenna vaihdon hyväksyntä olemassa olevaan luetteloliikkeeseen. Säilytä rivin identiteetti myös vapaassa treenissä; vaihtoehdon valinta ja uuden liikekohdan lisääminen ovat erillisiä toimintoja. Tarkista [aktiivisen treenin näkymä](../../src/features/workout/components/ActiveWorkoutScreen.tsx) ja palautus tallennetusta treenistä, kun yhdellä ohjelmarivillä on useita kirjauksia.

Hyväksymiskokeet: vaihto ilman asetettuja vaihtoehtoja, vaihto ennen ensimmäistä sarjaa ja sen jälkeen, paluu alkuperäiseen liikkeeseen, haun peruminen, ohjeen avaus keskeneräisellä syötteellä sekä sovelluksen sulkeminen ja avaaminen offline-tilassa. Historian ja edistymisraportin on näytettävä kunkin sarjan todellinen liike. Prototyypin harjoitus on esimerkkidataa muistissa.


## Sarjalomakkeen käytös (tarkistettu koodista)

Tuotantototeutuksessa käytetään samaa [SetInputForm](../../src/features/workout/components/SetInputForm.tsx) -komponenttia. Sarjan tallennus välittää painon, toistot, valinnaisen RIR-arvon 0–5 ja kolme itsenäistä merkintää (Failure, Paused, Slow Eccentric). Tavoite-RIR tulee ohjelmariviltä, toteutunut RIR sarjalta. Kirjauksen jälkeen paino ja toistot jäävät syötteisiin. Muut valinnat nollautuvat. RIR 0 eroaa tyhjästä valinnasta.

[ExerciseView](../../src/features/workout/components/ExerciseView.tsx) näyttää myös edellisen treenin sarjat ja historiasta lasketun painoehdotuksen, kun tiedot löytyvät. Edellisen sarjan napautus kopioi painon ja toistot. Painoehdotus muuttaa vain painoa. Kirjatun sarjan tiedot voi tarkistaa tai poistaa. Tuotannossa Kirjaa sarja estetään myös treenin tallennuksen ollessa kesken tai epäonnistunut. Luonnos käyttää muistissa olevia esimerkkisarjoja.

Liikeohjeen avaaminen säilyttää kaikki kuusi syötettä. Vaihto tallettaa keskeneräisen lomakkeen alkuperäiselle treeniriville ja liikkeelle. Paluu siihen palauttaa myös valitun RIR:n ja merkinnät.
