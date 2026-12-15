# GymTrackin aktiivinen treeninäkymä

> Arkistoitu suunnitelma. Treeninäkymä ja palautusajastin julkaistiin yhdessä 14.12.2026. Katso [julkaistu toteutus](../../wiki/workout-flow.md) ja [testitulokset](../../wiki/testing.md#release-verification-on-2026-12-14).

Toteutussuunnitelma 14.12.2026. Lähtöversio `4a78187`. Ensimmäinen julkaisu kattaa treenin otsikon, sarjan kirjaamisen ja liikkeen vaihdon. Palautusajastimelle on oma julkaisu, koska se muuttaa ohjelmatietoja.

## Miltä treenin pitää tuntua

Kun avaan puhelimen kesken Alavartalo B:n, näen heti liikkeen, tavoitteen ja seuraavan sarjan. Voin käyttää viime treenin painoa, katsoa ohjeen tai vaihtaa vapaana olevaan laitteeseen. Jos olen jo kirjannut yhden sarjan, vaihto säilyttää sen ja jatkan saman tavoitteen toiseen sarjaan.

Käytä nykyistä sinistä, vaaleaa lomaketta ja sovelluksen omaa kirjasinta. Otsikon hillitty liukuväri ja valitun liikkeen pieni kuva erottavat aktiivisen treenin ohjelman selailusta. Pidä paino ja toistot suurina ja numerot tasalevyisinä. Esimerkki kuvaa tilannetta yhden kirjatun sarjan jälkeen.

```text
Alavartalo B          24:18       Lopeta treeni
  ‹                 Liike 4 / 6               ›
                  ─ ─ ─ ▰ ─ ─
Hack-kyykky                          [liikekuva]
1/2 sarjaa · 12–15 toistoa · RIR 3
[       Liikeohje       ] [    Vaihda liike    ]

Kohtuullinen kuorma. Palautus noin 90 s.
Edellinen treeni
[ 37,5 × 14 · RIR 3    ] [ 40 × 12 · RIR 2     ]
Painoehdotus                         Käytä 40 kg
Paino (kg)                Toistot
[         40           ] [         12          ]
[               Kirjaa sarja 2                 ]
Toistovara (RIR) · vapaaehtoinen
[ 0 ]   [ 1 ]   [ 2 ]   [ 3 ]   [ 4 ]   [ 5 ]
```

Sarjan lisämerkinnät, kirjatut sarjat, poisto ja liikkeen lisäys jatkuvat alempana. Alapalkin Treeni, Historia ja Edistyminen pysyvät käytettävissä. Käytä treeninäkymässä yhtä kieltä kerrallaan. Sovita uudet tekstit suomeksi ja englanniksi myös dialogeihin, virheisiin ja painikkeiden saavutettaviin nimiin. Käyttäjän nimeämät liikkeet ja ohjelmat säilyttävät oman nimensä.

## Havainnot ennen toteutusta

Paikallinen tuotantokoonti, Playwrightin WebKit, 375 × 667 CSS-pikseliä, oletusteksti ja näppäimistö suljettuna. Kiinteän alapalkin yläreuna oli 611 pikselin kohdalla. Testissä käytettiin Alavartalo B:n hack-kyykkyä. Edellisessä treenissä oli kaksi sarjaa, 37,5 kg × 14 ja 40 kg × 12, sekä toistovarat 3 ja 2.

| Näkymä | Kirjauspainikkeen alareuna | RIR-rivin alareuna |
| --- | ---: | ---: |
| Nykyinen sovellus ilman historiaa | 734 px | 844 px |
| Nykyinen sovellus, historia ja painoehdotus | 932 px | 1 041 px |
| Suomenkielinen HTML-luonnos, historia ja painoehdotus | 577 px | 662 px |
| Sama luonnos, tiiviimpi otsikko ja pienemmät välit | 523 px | 600 px |

Kahden alimman rivin mittaukset perustuvat luonnokseen. Alapalkin tila on vähennetty laskennallisesti. Tiiviin version koe tehtiin vain selaimen muistissa. Jäljelle jäi 11 px ennen alapalkkia, joten lopullinen sovitus pitää mitata iPhonen kotinäyttösovelluksessa myös näytön turva-alueiden kanssa. Todellinen näppäimistö vaatii oman kokeensa. [Aiempi simulaattorihavainto](../2026-12-02-simulator-findings-and-backlog.md)

## 1. Yksi otsikko ja yksi vieritysalue

- [App.tsx](../../src/App.tsx) ja [App.css](../../src/App.css). Käytä treenin omaa otsikkoa, kun treenivälilehdellä näkyy aktiivinen treeni. Poista samalla yleisen otsikon 52 px:n tilavaraus. Säilytä sovelluksen tavallinen otsikko muilla välilehdillä, aloituksessa ja yhteenvedossa. Tyhjässä treenissä pääsee lisäämään liikkeen ja lopettamaan.
- [ActiveWorkoutScreen](../../src/features/workout/components/ActiveWorkoutScreen.tsx). Näytä ylimpänä päivän nimi, kulunut aika ja Lopeta treeni. Ilman päivää käytä ohjelman nimeä tai vapaan treenin otsikkoa. Koko pitkä ohjelmanimi löytyy treenin tiedoista tai lopetusdialogista. Lopetus avaa nykyisen vahvistuksen. Vain erikseen vahvistettu hylkäys hävittää treenin.
- Sijoita edellinen ja seuraava liike laskurin molemmille puolille. Tekstilaskuri ilmaisee sijainnin. Palkki korostaa nykyistä kohtaa, sillä käyttäjä saa myös ohittaa liikkeitä. Pitkissä treeneissä pelkkä tekstilaskuri riittää. Näytä liikkeen nimi näkymän pääotsikkona. Käytä [nykyistä piirtäjää](../../src/features/exercise/guides/scenes.ts) ja samaa kuvakenttää kuin liikeohjeessa. Valitse liikkeelle tunnistettava pysäytyskuva. Jos kuva puuttuu, anna tila nimelle.
- Anna otsikon vieriä lomakkeen mukana. Kiinteä koko otsikko söisi näppäimistön avaamisen jälkeen suurimman osan tilasta. Pidä `.app-content` ainoana vieritysalueena ja varaa alapalkin korkeus sekä turva-alue kerran. Rajaa tyylit aktiiviseen näkymään. [WebKitin turva-alueet](https://webkit.org/blog/7929/designing-websites-for-iphone-x/), [repon Safari-havainnot](../../wiki/safari-webkit.md)
- Mitoita normaalikokoiset ohje- ja vaihtopainikkeet vähintään 48 CSS-pikselin korkuisiksi ja kirjauspainike 52 pikselin korkuiseksi. Jokaiselle toiminnolle vähintään 44 × 44 CSS-pikselin kosketusalue ja näkyvä painallustila. Tämä on PWA:n mitoitusvalinta. Applen yleinen suositus on 44 × 44 pistettä. Suurella tekstillä anna rivien kasvaa. [Apple, Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- Lyhyellä näytöllä pienennä ensin tyhjää tilaa ja liikekuvaa. Tarvittaessa jätä pikkukuva pois. Pitkien ohjeiden, monien aiempien sarjojen ja suurennetun tekstin kanssa salli pystysuuntainen vieritys. Älä typistä käyttäjän muistiinpanoja. Tarkista tekstin kontrasti liukuvärin vaaleimmassa kohdassa, tavalliselle tekstille vähintään 4,5:1. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## 2. Sarjan kirjaaminen ja liikkeen vaihto

Säilytä [ExerciseView](../../src/features/workout/components/ExerciseView.tsx), [SetInputForm](../../src/features/workout/components/SetInputForm.tsx) ja niiden nykyiset säännöt. Edellisen sarjan napautus kopioi painon ja toistot. Painoehdotus muuttaa vain painoa. Kirjaus säilyttää painon ja toistot sekä tyhjentää RIR:n ja kolme merkintää. RIR 0 eroaa tyhjästä. Painokenttä hyväksyy desimaalipilkun.

1. Pidä paino, toistot ja kirjauspainike samassa ryhmässä. Kohdistettaessa tarkista koko ryhmän näkyvyys. Jos näppäimistö peittää sen, vieritä vain tarvittava matka. Käytä ensisijaisesti CSS:n vieritysvaroja. Lisää tarvittaessa `visualViewport`-tarkistus, joka huomioi myös näkyvän alueen siirtymän. Älä siirrä kohdistusta pois syötekentästä kirjauksen jälkeen. [MDN, VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport), [WCAG, kohdistuksen näkyvyys](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
2. Avaa Liikeohje ja Vaihda liike samasta toimintorivistä. Käytä nykyisen ohjeen tapaan modaalista dialogia, jossa sulkeminen on aina ulottuvilla. Sulkeminen palauttaa kohdistuksen avaajaan. Vaihdon jälkeen kerro uusi liike ruudunlukijalle. Animaatio alkaa käyttäjän pyynnöstä. Huomioi vähennetyn liikkeen asetus myös lyhyissä siirtymissä. [WAI-ARIA, dialogi](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [MDN, vähennetty liike](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
3. Erota treenin kohta ja sille tehdyt kirjaukset. Nykyinen [useWorkout](../../src/features/workout/hooks/useWorkout.ts) lisää lokirivin, kun laite vaihtuu kirjatun sarjan jälkeen. Toistin tilanteen WebKitillä. Hack-kyykyn vaihtaminen goblet-kyykkyyn muutti laskurin 4/6:sta 5/7:ään. Ryhmittele saman `programRow.index`-arvon merkinnät yhdeksi kohdaksi. Käytä samaa ryhmittelyä laskurissa, nuolissa, sarjatavoitteessa ja poistossa. Näytä sarjojen yhteydessä oikea liike. Palatessa kohtaan valitse sen viimeisin käytetty vaihtoehto. Lisää liike luo aina uuden kohdan.
4. Näytä ensin ohjelman vaihtoehdot ja tarjoa haku koko liikeluettelosta. Tarkista valittu tunniste luettelosta myös tilaa päivitettäessä. Anna vapaan treenin ja ohjelmarivittömien liikkeiden kohdille vakaa tunniste, joka säilyy vaihtoehtoa vaihdettaessa. Vanhoissa treeneissä käsittele kukin ryhmittämätön merkintä omana kohtanaan. Pelkkä liikkeen nimi tai tunniste ei yksilöi kohtaa. [Vaihdon tarkempi suunnitelma](treeniliikkeen-vaihto.md)
5. Säilytä keskeneräiset syötteet treenin, kohdan ja valitun liikkeen mukaan lomakkeen ulkopuolella. Tämä estää Reactin avaimen vaihtumista hävittämästä luonnosta. Testaa myös käynti Historia-välilehdellä. Ensimmäisessä versiossa luonnos säilyy avoimen sovelluksen muistissa. Kirjatut sarjat palautuvat IndexedDB:stä myös uudelleenkäynnistyksen jälkeen. [React, tilan säilyminen](https://react.dev/learn/preserving-and-resetting-state)
6. Näytä lyhyt kuittaus vasta, kun kyseisen sarjan tallennus on onnistunut. Estä tuplakirjaus tallennuksen aikana. Virhetilassa tarjoa nykyinen uudelleenyritys, joka tallentaa saman treenin uudelleen. Pidä painikkeen paikka vakaana. Säilytä tallennusvirhe näkyvissä myös lomakkeelle vieritettäessä.

## 3. Palautusajastin omana julkaisunaan

Nykyiset palautusajat ovat [ohjelmapohjan](../../src/features/program/hooks/usePrograms.ts) huomautustekstiä. Esimerkiksi hack-kyykyssä lukee noin 90 sekuntia ja romanialaisessa maastavedossa 2–3 minuuttia. Sarjatiedossa ei ole aikaleimaa.

- Lisää ohjelmariville valinnainen `restSeconds`, kun kesto on yksiselitteinen. Säilytä vaihteluväli tekstinä, kunnes käyttäjä valitsee keston. Jos kesto puuttuu, ajastin ei käynnisty automaattisesti. Käytä treeniin kopioidun ohjelmarivin arvoa.
- Aloita palautus sarjan kirjaushetkestä. Näytä aika samassa tilassa kuin palautusohje ja tarjoa Ohita. Anna käyttäjän kirjata seuraava sarja heti. Se korvaa käynnissä olevan palautuksen. Säilytä ajastin ohjetta katsottaessa ja liikettä vaihdettaessa. Poista se lähtösarjan poiston, treenin tallennuksen tai hylkäyksen yhteydessä.
- Tallenna palautuksen määräaika ja lähtösarjan yksilöivä tunniste yhdessä [keskeneräisen treenin](../../src/features/workout/activeWorkoutStore.ts) kanssa. Vältä kirjoittamista sekunnin välein. Laske jäljellä oleva aika kellosta myös näytön lukituksen, sovellukseen paluun ja uudelleenkäynnistyksen jälkeen. Päivitä vain kellokomponenttia. Valmistumisesta riittää yksi ilmoitus näkymässä. Lukitun puhelimen hälytys on erillinen ominaisuus. [MDN, sivun näkyvyys ja tausta-ajastimet](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
- Otsikon muutos ei vaadi ohjelmadatan migraatiota. Ajastinta varten tallenna nykyiset oletuspäivät vertailuun ennen muutosta ja päivitä [ohjelmamigraatio](../../src/features/program/migrateBuiltInProgram.ts) samassa julkaisussa. Täydennä puuttuvat kestot tunnistettuihin oletuspäiviin, säilytä omat muokkaukset ja varmista, että toinen lataus ei muuta mitään. Vanhat aktiiviset treenit avautuvat ilman käynnissä olevaa palautusta. [Repon migraatio-ohje](../../wiki/storage.md#changing-a-built-in-template)

## Julkaisun hyväksymiskokeet

| Koe | Hyväksymisehto |
| --- | --- |
| 375 × 667, hack-kyykky, kaksi edellistä sarjaa ja painoehdotus | Kirjauspainike näkyy kokonaan alapalkin yläpuolella oletustekstillä. Tarkista RIR-rivi erikseen. |
| 320 × 568, 390 × 844, vaakasuunta, pitkät nimet ja suurennettu teksti | Ei sivuttaisvieritystä. Kaikki toiminnot saavutettavissa. Tarkista myös ilman kuvaa ja ilman historiaa. |
| Kotinäyttöön asennettu iPhone-PWA ja Safari | Syötä 42,5 kg ja 12 toistoa. Kirjaa kaksi sarjaa, kumpikin yhdellä painalluksella näppäimistö auki. Tarkista myös lopetus heti vierityksen jälkeen. |
| Ohje, vaihto ja palautus | Syötä kaikki kuusi arvoa, myös RIR 0. Peru vaihto ja sulje ohje. Tarkista arvot. Kirjaa sarja, vaihda liikettä ja palaa. Laskuri näyttää 4/6, tavoite 1/2. Seuraava liike on 5/6. |
| Tallennus ja päivitys | Kokeile kaksoisnapautusta, epäonnistunutta tallennusta ja uudelleenyritystä. Avaa vanha treeni päivityksen jälkeen samasta osoitteesta myös ilman verkkoa. Tarkista historia ja edistyminen kummankin liikkeen omilla painoilla. Odottava PWA-päivitys saa aktivoitua vasta yhteenvedon jälkeen. |
| VoiceOver ja vähennetty liike | Kuuntele liikkeen nimi, sijainti ja kirjauskuittaus. Dialogin aikana alapalkki ei ota vastaan painalluksia. Kello ei keskeytä lukemista sekunnin välein. |
| Ajastimen julkaisu | Testaa muuttamaton ja muokattu oletuspäivä, vanha varmuuskopio, kaksi peräkkäistä latausta, puhelimen lukitus ja ohitus. Tarkista, ettei poistettu sarja jätä ajastinta käyntiin. |

Laajenna [treenin hyväksymiskoetta](../../scripts/workout-acceptance.mjs) ja [ohjeiden WebKit-koetta](../../scripts/guide-acceptance.mjs). Aja `npm test`, `npm run lint`, `npm run acceptance` ja `node scripts/guide-acceptance.mjs`. Tee lopuksi [asennetun PWA:n tarkistus](../../wiki/testing.md#installed-iphone-app). Päivitä toteutuksen yhteydessä wiki ja muutosloki.
