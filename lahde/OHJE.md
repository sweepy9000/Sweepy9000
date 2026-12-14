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
