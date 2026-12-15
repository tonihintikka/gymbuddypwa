# GymTrackin liikeanimaatiot

> Arkistoitu suunnitelma. [Nykyinen ohje tekijälle](../../tools/motion/README.md) kuvaa liikereseptit ja kuvan lisäämisen sovellukseen. Alla oleva JSON-esimerkki on varhainen ehdotus. [Sovellus](../../wiki/exercise.md#adding-a-guide) piirtää liikkeen TypeScript-taulukoista.

Ehdotus 11.12.2026. Agentti lukee liikkeen kuvauksen ja tunnetun laitteen rakenteen. Se kirjoittaa liikkeestä pienen JSON-tiedoston. GymTrackin piirtokoodi tulkitsee tiedoston samalla tavalla joka kerta. Käyttäjä voi katsoa yhden toiston tai selata vaiheita. [Avaa toimiva mekanismin luonnos](../laiteliikkeen-luonnos.html).

## Miten kuvaus muuttuu liikkeeksi

1. **Laitteen kuvaus tehdään kerran.** Piirretään rungon tunnistettavat muodot, istuin, tuet ja liikkuvat osat. Osalle annetaan nimi ja sallittu liiketapa: kierto nivelen ympäri, liuku kiskolla tai pysyminen paikallaan. Kahva on piste vipuvarressa. Malliin kirjataan kuvakulma, valmistaja sekä mallitunnus, jos se on vahvistettu. Yhdestä kuvasta nähty ja sivusta tai ohjekilvestä tarkistettu tieto merkitään erikseen.
2. **Agentti kirjoittaa liikkeen vaiheet.** Syötteenä ovat nykyinen Exercise.id, kuvaus, valittu laitemalli ja sen sallimat liikkeet. Esimerkiksi ”vie kahvat yhteen ja palauta” antaa tilat auki → kiinni → auki. Agentti viittaa olemassa oleviin asentoihin ja lisää kuhunkin vaiheeseen lyhyen FI/EN-ohjeen. Tarkat kulmat ja nivelpisteet tulevat laitemallista. Jos suunta, säädön toiminta tai asento jää epäselväksi, tulos on luonnos ja mukana on täsmäkysymys. Agentin tuotos on skeeman mukaista dataa. Sivulle ei ladata agentin kirjoittamaa JavaScriptiä tai HTML:ää.
3. **Yhteinen SVG-piirtäjä muodostaa kuvan.** Sama etenemisluku 0–1 ohjaa sekä toistoa että liukusäädintä. Kääntyvän varren pituus pysyy vakiona. Kahva saadaan varren päästä jokaisessa ruudussa. Kun mukana on ihminen, käsi kiinnitetään kahvaan ja kyynärpää ratkaistaan olkapään ja käden väliin kahdella vakiopituisella osalla. Jos kahva jää ulottumattomiin, malli palautetaan korjattavaksi. Penkki, jalat ja tuet saavat omat kiinnityspisteensä.
4. **Tarkistus ennen lisäämistä sovellukseen.** Koonti hylkää tuntemattomat osat, sallitun liikeradan ylitykset ja puuttuvat asennot. Tekijä tarkistaa alku-, väli- ja loppuasennot sekä palautuksen. Salin laitteen tunteva henkilö vertaa kuvaa todelliseen laitteeseen. Liikunta-alan osaaja tarkistaa julkaistavat suoritustekstit ja erityisesti kohdat, joissa käyttäjän pitää varoa jotain.

Seuraava on ehdotettu agentin tulos, kun käytettävissä on varmennettu laitemalli ja siinä nimetyt pääteasennot. Esimerkin salilaite on vielä luonnos.

```json
{
  "exerciseId": "precor-pec-fly",
  "rigId": "gym-pec-fly/v1",
  "view": "top",
  "phases": [
    { "pose": "open", "at": 0 },
    { "pose": "closed", "at": 0.5 },
    { "pose": "open", "at": 1 }
  ],
  "contacts": { "leftHand": "leftGrip", "rightHand": "rightGrip" },
  "review": "draft"
}
```

[HTML-luonnoksessa](../laiteliikkeen-luonnos.html) on tätä yksinkertaisempi ensimmäinen malli. JSON määrittää nivelten sijainnin, varren pituuden, päätekulmat ja esityksen keston. Kesto havainnollistaa liikettä. Luonnos näyttää laitteen mekaniikan. Hahmo ja agentin generointi kuuluvat pilottiin.

## Mitä salin kuvista voi käyttää

| Kuva | Piirrettävä havainto | Ennen suoritusohjeen hyväksymistä |
|---|---|---|
| 3678 | IRONFIT, painopakka, istuin, alhaalla nivelöidyt varret | Tarkista käyttöasennon kahvat ja niiden rata sivusta. |
| 3679 | Vino penkki, pitkät vipuvarret ja levypainot | Tarkista vivun akseli ja kahvan päätepisteet toisesta kulmasta. |
| 3680 | Istuin, selkätuki ja sivulta näkyvä vivusto | Tarkista liikkuvat osat toisen asennon kuvalla. |
| 3681 | Precor, kapeat pehmusteet, ylhäällä kaksi nivelkokonaisuutta | Sopii ensimmäiseksi. Vahvista mallitunnus kilvestä ja käsivarsien rata. |
| 3696 | ATX, kaksi jalkatasoa ja keskellä mekanismi | Tarkista käyttötapa ja kiinnitys kilvestä ennen liikeradan valintaa. |
| 3697 | Vino jalkalevy, pehmustettu tuki ja yläpuolinen vipurunko | Tarkista tuen liikerata sivusta. |

Precorin [RSL0505](https://www.precor.com/en-US/products/RSL0505) on esimerkki laitteesta, jossa on kaksiniveliset varret ja kaksi käyttötapaa. Kuvan 3681 mallinumero on avoin. Luonnoksen yksi nivel per puoli havainnollistaa sulkeutumista. Jos oikean laitteen toinen nivel muuttaa kahvan rataa olennaisesti, sille lisätään oma nivel. Salin alkuperäiset kuvat ovat paikallisia referenssejä. Julkaistavaan pakettiin riittävät geometria ja tarkistetut ohjeet.

## Venyttely ja lämmittely

Kokeile [goblet-kyykkyä](../liike-esimerkit.html#kyykky) ja [pohjevenytystä](../liike-esimerkit.html#venytys). Liukusäätimellä voi pysähtyä haluttuun asentoon.

Sama soitin voi piirtää kehon yksinään. Bird Dog tarvitsee vasemman ja oikean puolen erottuvan kuvakulman, vastakkaisen käden ja jalan ojennuksen sekä paikallaan pysyvien tukipisteiden merkinnät. Staattisessa venytyksessä näytetään siirtyminen asentoon, pito ja poistuminen. Pidon ajan kuva pysyy paikallaan. Dynaamisessa lämmittelyssä voidaan näyttää yksi hallittu edestakainen liike. Suositellut pitoajat tai harjoitusannokset tarvitsevat oman tarkistetun lähteen. Animaation kellosta niitä ei voi päätellä.

## Sovitus GymTrackiin ja kokeilun rajat

- Liitä erillinen ohjerekisteri nykyiseen Exercise.id-tunnukseen. Sisäänrakennetut liikkeet ja niiden FI/EN-kuvaukset tulevat jo [koodista](../../src/features/exercise/hooks/useExercises.ts). Tallennettuihin ohjelmiin tai treenihistoriaan ei tarvita muutosta.
- Lisää ”Näytä liike” päivän esikatseluun ja aktiivisen liikkeen yhteyteen. Näytä ensin tunnistuskuva, säätökohta ja teksti. Toisto käynnistyy napista. Askelpainikkeet toimivat myös vähennetyn liikkeen asetuksella. Epävarmalle liikkeelle näytetään tarkistettu teksti. Paluu ohjeesta säilyttää kesken olevan sarjan.
- Säilytä Gitissä laitegeometria, vaihedata ja lähdeviite. Paketoi hyväksytyt ohjeet versionimellä ja lisää pilotti Workboxin esivälimuistiin, jotta ohje avautuu ensimmäistä kertaa myös salilla ilman verkkoa. Lataa piirtäjä vasta ohjeen avauksessa. Ehdotettu budjetti: yhteinen piirtäjä, yksi laite ja kolme ohjetta yhteensä alle 30 kt gzip-pakattuna. Mittaa myös levyllä oleva välimuisti ja ensimmäisen avauksen viive iPhonessa.
- Pilotti: yksi tunnistettu Precor ja sille Pec Fly, kehonpainoliikkeeksi Bird Dog ja kolmanneksi yksi vahvistettu venytys. Hyväksy, jos vähintään neljä viidestä kokeilijasta löytää oikean laitteen ja tunnistaa liikkeen suunnan ilman selostusta. Jokainen väärin ymmärretty säätö korjataan. Jos laite ei erotu samannäköisestä naapurilaitteesta, kokeile ensin parempaa tunnistuskulmaa tai pientä rajattua tunnistuskuvaa.

## Miksi juuri SVG

[SVG tukee kiertoa annetun pisteen ympäri](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/animateTransform). Selain voi piirtää saman geometrian kaikissa asennoissa. [W3C:n esimerkissä](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) opetuskuvan voi pysäyttää ja käynnistää uudelleen. [Rive](https://rive.app/docs/runtimes/web/web-js) on varteenotettava, jos animaattori rakentaa ja ylläpitää hahmot visuaalisessa editorissa. Sen verkkoversio tarvitsee oman JS/WASM-ajoympäristön. [MediaPipe](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) voisi myöhemmin poimia paikallisesta esimerkkivideosta kehon nivelpisteitä tekijän tarkistettavaksi. Laitteen vivut ja oikeat säädöt pitää mallintaa erikseen.
