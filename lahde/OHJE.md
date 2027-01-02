# TurboClean 9000 – lähdekoodi

Harmiton jäynäohjelma postituslistalle. Tämä kansio on ohjelman lähdekoodi.
Repon juuressa olevat `manifest.json` ja `resources.neu` ovat se päivitys,
jonka asennetut ohjelmat hakevat avautuessaan.

## Rakenne
- `app/resources/index.html` – koko ohjelma (sama sivu toimii selaimessa ja työpöytäohjelmana)
- `app/neutralino.config.json` – työpöytäohjelman asetukset ja **versionumero**
- `pkg/README.txt` – LUEMINUT.txt, joka menee zippeihin
- `pkg/macapp/` – Mac-sovelluksen runko (Info.plist, kuvake)
- `release.sh` – rakentaa Windows-, Mac- ja Linux-versiot ja zipit; `--push` julkaisee päivityksen
- `testit/pelaa.js` – automaattinen läpipeluutesti
- `kieli/` – englanninkielinen versio: `en.json` (käännökset), `th.json` (thaitekstitys), `rakenna.js` tekee `app/resources/en.html`:n

## Uuden version julkaisu
1. Tee muutos `app/resources/index.html`-tiedostoon.
2. Nosta `version` tiedostossa `app/neutralino.config.json` (esim. 9000.3.0 → 9000.3.1).
   Ilman korotusta asennetut ohjelmat eivät päivity.
   Päivitä samalla ruudulla näkyvä versio `const VERS` index.html:ssä (9000.6.1 → '6.1'); release.sh tarkistaa sen.
3. Testaa: `node testit/pelaa.js /tmp/t web std Vilho` (ja muita versioita).
4. `./release.sh --push` – rakentaa kaiken, tekee zipit `downloads/`-kansioon ja vie
   päivityksen sekä tämän lähdekoodin GitHubiin.
   Samalla ilmoitustaululle tulee viesti päivityksestä. Oman viestin saa näin:
   `ILMO="Uusi versio! Kurkatkaa kirjautumisruutua." ./release.sh --push`. Viestin voi kirjoittaa myös ilman julkaisua:
   `python3 ilmoita.py "Viesti"` ja sitten commit ja push.

Kaverien koneet hakevat päivityksen seuraavalla avauksella ja käyttävät sitä sitä seuraavalla.

## Muisti ja Antonin kosto (versio 4)
- Kun versio pelataan loppuun, se merkitään pelatuksi. Työpöytäohjelma tallentaa tiedon
  `Neutralino.storage`-muistiin (avain `turboclean-progress`, tiedosto `.storage/` ohjelman kansiossa),
  ja selainversio `localStorage`en. Päivitys ei koske `.storage`-kansioon.
- Kirjautumisruudun kuusi sinettiä: tavallinen versio + viisi salaista. Kun kaikki on kerätty,
  ”Salaisin versio” avautuu: **Antonin kosto** (koodi `k`).
- Testi: `node testit/pelaa.js /tmp/t nat kosto kosto:Toivo` (skripti avaa sinetit itse).
  `PLAYED=std,sail` täyttää valmiiksi tallennetun edistymisen.
- Antonin kuvat ovat `index.html`:ssä base64-muodossa (`KA` ja `KB`), metatiedot poistettuna.

## Versio 5: pokaalit, joulu, ilmoitustaulu ja vastaisku
- **Pokaalit.** Jokaisessa versiossa on kolme pokaalia (myös Antonin kostossa). Pakollisia on 21; joulun ja
  vastaiskun pokaalit ovat bonuksia.
  Kirjautumisruudun Pokaalikaappi näyttää vihjeet; nimi paljastuu, kun pokaali on ansaittu.
  Tallennus kuten sineteillä, avaimella `turboclean-pokaalit` (koneen oma muisti).
- **Joulukuusi.** Kirjautumisruudun kuusi sytyttää joulukuussa yhden pallon päivässä. Jouluversio
  (koodi `j`) aukeaa jouluaattona 24.12.2026 ja pysyy sen jälkeen auki ympäri vuoden.
- **Antonin vastaisku** (koodi `a`) aukeaa, kun kaikki 21 pakollista pokaalia on kerätty. Siinä on kolme bonuspokaalia.
  Pullojuhla-video (`GG`) on pikselöity 54×96-kuvasarja ilman ääntä ja metatietoja, jotta videolla näkyviä
  sivullisia ei tunnista.
- **Itsetuholaskuri** on täysi (10 s) vain ensimmäisellä kerralla. Kun koneella on jo pelattu jokin versio loppuun,
  laskuri on 3 s ja kaatumisruutu nopeampi.
- **Ilmoitustaulu.** Ohjelma lukee repon juuren tiedoston `ilmoitustaulu.json` ja näyttää kolme ensimmäistä
  viestiä keltaisella lapulla kirjautumisruudulla. Muokkaa sitä suoraan GitHubissa (kynäkuvake → Commit changes):
  ```json
  {"viestit":[
    {"pvm":"20.12.2026","teksti":"Uusin viesti ylimmäksi."},
    {"pvm":"15.12.2026","teksti":"Vanhempi viesti."}
  ]}
  ```
  Julkaisua ei tarvita. GitHubin välimuisti voi viivästää muutosta noin 5 minuuttia. Jos tiedosto on rikki tai
  tyhjä, lappua ei näytetä. Älä paljasta viesteissä jäynää: ne näkyvät ennen kuin uhri painaa mitään.
- Testit: `node testit/pelaa.js /tmp/t nat joulu joulu:Joel` (aika siirretään jouluaattoon),
  `... vasta vasta:Vilho` (pokaalit valmiiksi), `TROPHIES=all` tai `NOW=2026-12-24T18:00`.
  `node testit/pokaalit.js joel--t` pelaa version ja yrittää kerätä sen pokaalit.

## Versio 7: uusivuosi, mokakela, osa 3, päivän häiriö ja vaatekaappi
- **Uusivuosi** (koodi `u`) aukeaa uudenvuodenaattona 31.12.2026 ja pysyy auki. Lupaukset, ilotulitus, valanta,
  keskiyö ja todistus. Kolme bonuspokaalia. Testi: `node testit/pelaa.js /tmp/t nat uusi uusi:Toivo`.
- **Mokakela** aukeaa kirjautumisruudulla, kun koneella on pelattu loppuun kaikki: tavallinen versio, salaiset
  versiot, Antonin kosto ja vastaisku. Kaksi bonuspokaalia (katso loppuun, huuda POIKKI! viisi kertaa).
- **Jäynäsota, osa 3** -kortti ilmestyy vastaiskun jälkeen. Ensi-ilta luetaan `ilmoitustaulu.json`-tiedostosta:
  ```json
  {"osa3":"1.3.2027","viestit":[...]}
  ```
  Ilman päivää kortissa lukee "ensi-ilta julkistetaan pian". Päivän jälkeen: "Anton myöhästyi".
- **Päivän häiriö**: joka avauskerralla kirjautumisruudulla tapahtuu yksi pikkujuttu (makkarakursori, sekoittuneet
  nimet, väsynyt painike, kurkkiva Sweepy, käveleva lokki, takaperin käyvä kello…). Vain kirjautumisruudulla.
- **Sweepyn vaatekaappi**: jokaisesta versiosta, josta on pokaali, saa asusteen. Valittu asuste näkyy tavallisessa
  versiossa. Valinta tallennetaan pokaalien muistiin (`_puku`).

## Puhelinversio: Sweepy Pocket

Kansiossa `puhelin/` on puhelimelle tehty oma versio. Se on yksi HTML-tiedosto, ja GitHub Pages jakaa sen
osoitteessa https://sweepy9000.github.io/Sweepy9000/puhelin/ (kun Pages on päällä: Settings → Pages →
Deploy from a branch → main / root). Muutokset näkyvät heti, kun ne on pushattu, eikä erillistä julkaisua tarvita.

Kaverit avaavat linkin ja lisäävät sen kotivalikkoon:
- iPhone: Safari → Jaa → Lisää Koti-valikkoon
- Android: Chrome → valikko (⋮) → Lisää aloitusnäyttöön

Valmis linkki suoraan tiettyyn versioon: `puhelin/#nimi--koodi--lähettäjä`, esimerkiksi `#joel--s`.
Koodit ovat samat kuin tietokoneversiossa (s, p, t, v, i, h, k, ja bonukset j = joulu, u = uusivuosi, a = vastaisku).

Sinetit tallentuvat puhelimen selaimeen, joten jokainen puhelin kerää omansa.

### Sweepy Pocket 2.0

Puhelimessa on nyt samat jutut kuin tietokoneversiossa, mutta puhelimen tapaan:
- **Pokaalit**: 21 pakollista ja 11 bonusta, omat puhelinvihjeet (esim. ravista, napauta, puhalla).
  Ne tallentuvat avaimeen `sweepy-pocket-pokaalit`. Pokaalikaappi on kirjautumisruudun Bonusta-rivillä.
- **TonttuPocket** (joulu) aukeaa 24.12.: joulukalenteri, pukki savupiipussa, tontun kiltteyschat ja
  lahjapaketti, jonka saa ravistettua auki. Kuusessa syttyy pallo joka joulukuun päivä. Pysyy auki joulun jälkeenkin.
- **Pocket 2027** (uusivuosi) aukeaa 31.12.: lupaus ryhmächattiin, raketit taivaalle napauttamalla,
  valanta ravistamalla ja lukitusnäytön keskiyö.
- **Antonin vastaisku** aukeaa, kun kaikki 21 pakollista pokaalia on kerätty. Pullojuhla näkyy tarinana
  (pikselöity, ei ääntä), vaalit ovat ryhmäkysely ja Anton väistelee napautuksia.
- **Mokakela** aukeaa, kun kosto ja vastaisku on pelattu. **Jäynäsota, osa 3** -kortti näkyy vastaiskun jälkeen,
  ja ensi-ilta tulee `ilmoitustaulu.json`in kentästä `osa3`.
- **Ilmoitustaulu**, **päivän häiriö** ja **Sweepyn vaatekaappi** toimivat kuten tietokoneella.
- Itsetuhon laskuri on 3 sekuntia, kun puhelimella on jo pelattu jotain.
- Kehittäjän avain toimii myös puhelimessa: kirjoita salalause Hermomyrkky-version salasanakenttään.

Testaus: `python3 -m http.server` repon juuressa ja sitten esimerkiksi
`node lahde/testit/pelaa-puhelin.js http://127.0.0.1:8000/puhelin/ secret:sail kuvakansio`.
Bonusversiot: `joulu:Joel`, `uusi:Joel` ja `vasta:Joel` (kello ja pokaalit asetetaan valmiiksi).

### Versio 8.0 ja Sweepy Pocket 3.0: yhteiset lisät

Koneella ja puhelimessa on nyt sama **pelihalli** kirjautumisruudun alaosassa. Lähdekoodi on yhdessä paikassa:
`lahde/yhteiset/sx.js` ja `sx.css`. Muokkaa niitä ja aja sitten `node lahde/yhdista.js`, joka kopioi ne
kumpaankin sovellukseen `SX`-merkintöjen väliin. Älä muokkaa kopioita suoraan. Kumpikin sovellus kertoo omat
tallennuksensa ja pokaalinsa `SX.init({...})`-kutsussa heti `/*SX-JS-END*/`-merkinnän jälkeen.

- **Bilepeli**: yksi laite kiertää porukassa, 12 kierrosta (kuka todennäköisimmin, tehtävä, visa).
- **Sweepyn seikkailu**: viisi kaverien maailmaa ja loppuvastus. Edistyminen tallentuu avaimeen `sweepy-seikkailu`
  (`{done, c}`). Jokainen maailma on tarkistettu läpäistäväksi, ja kaikki murut voi kerätä.
- **Keräilykortit**: jokaisesta pokaalista saa kortin. Kaksintaistelu Antonia vastaan, paras kolmesta.
- **Vuoden juhlat**: ystävänpäivä 14.2., pääsiäinen 28.3., vappu 30.4. ja juhannus 25.6.2027. Juhla aukeaa päivänään ja pysyy auki.
- **Jäynäpassi**: koodi `SWP-…`, jolla pelatut versiot ja pokaalit siirtyvät koneen ja puhelimen välillä.
- **Tee oma jäynä**: editori tekee linkin `puhelin/#oma=…`. Kaverin kirjoittamat tekstit näytetään aina pelkkänä tekstinä,
  ja loppuruudussa kerrotaan, kuka jäynän teki editorilla.
- **Jäynäsota, osa 3** aukeaa kaikille ensi-iltapäivänä (`osa3` ilmoitustaululla, oletus 27.1.2027) tai kun se on kerran pelattu.
  Ennen sitä kortti näyttää laskurin (ja teaserin vastaiskun pelanneille).
- Vain puhelimessa: **Sweepy-lemmikki** (avain `sweepy-pocket-lemmikki`). Virta, kylläisyys ja ilo laskevat oikeassa ajassa,
  ja temppuja voi opettaa yhden päivässä. Jos kolme päivää kuluu ilman käyntiä, Sweepy on sotkenut ja pölypallot siivotaan.
- Uudet pokaalit ovat bonuksia, joten vastaiskuun tarvitaan edelleen samat 21.

Testaus: `node lahde/testit/pelaa-sx.js pc|phone osa3|bile|kortit|passi|oma|peli|pet|juhla:0-3 [ISO-päivä]`
(palvelin repon juuressa portissa 8765) ja seikkailun läpäistävyys: `node lahde/testit/seikkailu-ratkaisu.js`.

## Versio 9.0: englanti ja thai
Kirjautumisruudun yläreunassa valitaan kieli: Suomi, English tai English + ไทย. Valinta tallentuu avaimeen
`turboclean-kieli` (`fi`, `en` tai `enth`), ja ohjelma avaa oikean sivun. Edistyminen ja pokaalit ovat samat kaikilla kielillä.

- Suomenkielinen `index.html` on alkuperäinen. **`en.html` tehdään siitä, eikä sitä muokata käsin.**
- Kun suomenkielistä tekstiä muuttuu tai tulee lisää: `node kieli/poimi.js` näyttää kääntämättömät palat.
  Lisää ne `kieli/en.json`:iin (`"="` = pidetään sellaisenaan) ja aja `node kieli/rakenna.js`. `release.sh` ajaa sen itse ja pysähtyy, jos käännöksiä puuttuu.
- `{0}`, `{1}` ovat koodin kohtia; käännöksessä samat numerot. `{0:n}` poistaa nimestä genetiivin ’s.
- Taivutukset ja muut koodin sisällä olevat suomen sanat vaihdetaan `rakenna.js`:n `CODE`-listassa.
- Thaitekstitys: `kieli/th.json` (englanninkielinen lause → thai). Lauseet puuttuvista saa listana:
  `node kieli/rakenna.js --th-list /tmp/th.json`. Tekstitys näkyy otsikoiden ja kappaleiden alla, napit pysyvät englanniksi.
- Testi englanniksi: `PAGE=en node testit/pelaa.js /tmp/t nat std Joel` (thai: lisäksi `KIELI=enth`).
- Puhelinversio on edelleen vain suomeksi.

## Versio 10.0: talviversio ja neljä uutta vaihetta
- **Talviversio** (`talvi`, koodi `w`) on bonus, joka on auki 1.1.–28.2.2027 ja sen jälkeen niillä koneilla, joilla se on pelattu.
  Vaiheet: pakkanen, lumityöt, auto ei käynnisty, pörssisähkö, avanto ja todistus. Kolme bonuspokaalia (`lapio`, `lammitin`, `avanto`)
  ja Sweepyn pipo vaatekaappiin. Testi: `node testit/pelaa.js /tmp/t nat talvi talvi:Vilho` (päivä siirretään 15.1.2027).
- **Tavallisen version uudet vaiheet:** `captcha` (Oletko robotti?), `pass` (salasanavaatimukset), `ai` (SweepyGPT) ja `printer` (tulostin).
  Ne eivät anna pokaaleja, joten vastaiskuun tarvitaan edelleen samat 21 pokaalia.
