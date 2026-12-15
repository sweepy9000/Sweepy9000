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

## Uuden version julkaisu
1. Tee muutos `app/resources/index.html`-tiedostoon.
2. Nosta `version` tiedostossa `app/neutralino.config.json` (esim. 9000.3.0 → 9000.3.1).
   Ilman korotusta asennetut ohjelmat eivät päivity.
3. Testaa: `node testit/pelaa.js /tmp/t web std Vilho` (ja muita versioita).
4. `./release.sh --push` – rakentaa kaiken, tekee zipit `downloads/`-kansioon ja vie
   päivityksen sekä tämän lähdekoodin GitHubiin.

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

## Puhelinversio: Sweepy Pocket

Kansiossa `puhelin/` on puhelimelle tehty oma versio. Se on yksi HTML-tiedosto, ja GitHub Pages jakaa sen
osoitteessa https://sweepy9000.github.io/Sweepy9000/puhelin/ (kun Pages on päällä: Settings → Pages →
Deploy from a branch → main / root). Muutokset näkyvät heti, kun ne on pushattu, eikä erillistä julkaisua tarvita.

Kaverit avaavat linkin ja lisäävät sen kotivalikkoon:
- iPhone: Safari → Jaa → Lisää Koti-valikkoon
- Android: Chrome → valikko (⋮) → Lisää aloitusnäyttöön

Valmis linkki suoraan tiettyyn versioon: `puhelin/#nimi--koodi--lähettäjä`, esimerkiksi `#joel--s`.
Koodit ovat samat kuin tietokoneversiossa (s, p, t, v, i, h, k).

Sinetit tallentuvat puhelimen selaimeen, joten jokainen puhelin kerää omansa.

Testaus: `python3 -m http.server` repon juuressa ja sitten esimerkiksi
`node lahde/testit/pelaa-puhelin.js http://127.0.0.1:8000/puhelin/ secret:sail kuvakansio`.
