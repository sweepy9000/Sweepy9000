TURBOCLEAN 9000 · versio 5
==========================

Avaaminen
  Windows: Tuplaklikkaa TurboClean9000.exe.
           Jos näkyy "Windows suojasi tietokonettasi":
           Lisätietoja -> Suorita silti.
           Vaatii Windows 10:n tai 11:n.
  Mac:     Tuplaklikkaa TurboClean9000.app. Ensimmäisellä kerralla macOS
           sanoo "TurboClean9000 ei avattu". Paina Valmis (ÄLÄ Siirrä
           roskakoriin). Avaa sitten Järjestelmäasetukset -> Tietosuoja ja
           turvallisuus, vieritä alas ja paina "Avaa silti" TurboClean9000:n
           kohdalla. Vahvista salasanalla tai Touch ID:llä. Vain kerran.
           Pikatapa: kirjoita Päätteeseen  xattr -dr com.apple.quarantine
           (välilyönti perään), raahaa TurboClean9000.app Pääte-ikkunaan
           ja paina Enter.
  Linux:   chmod +x TurboClean9000 ja aja se.
           Vaatii WebKitGTK:n (libwebkit2gtk-4.1).

Sulkeminen
  Ctrl+Shift+X (Macilla Cmd+Shift+X) toimii aina.
  Sulkunappi, Alt+F4 ja koko näytöstä poistuminen voivat vaatia
  muutaman yrityksen: viimeistään neljäs yritys onnistuu, ja ruudulle
  tulee ohje. Käyttöjärjestelmän pakotettu lopetus toimii aina
  (Windows: Ctrl+Shift+Esc, Mac: Cmd+Option+Esc).

Pidä kaikki tämän kansion tiedostot yhdessä (resources.neu kuuluu
ohjelmaan). Macilla siirrä TurboClean9000.app ensin Ohjelmat-kansioon.

Päivitykset
  Kun ohjelma avataan, se tarkistaa GitHubista, onko siitä uudempaa
  versiota. Jos on, se lataa sen ja tallentaa omaan kansioonsa
  (resources.neu), ja uusi versio on käytössä seuraavalla kerralla.
  Ilman nettiä ohjelma toimii ennallaan.
  Samalla se hakee GitHubista postituslistan ilmoitustaulun viestit
  (pelkkää tekstiä), jotka näkyvät kirjautumisruudulla.

Muisti
  Ohjelma muistaa tällä koneella, mitkä versiot on jo pelattu loppuun
  ja mitkä pokaalit on ansaittu.
  Muisti on samassa kansiossa (.storage) ja säilyy, vaikka ohjelma
  suljetaan tai päivittyy. Pidä siis ohjelma aina samassa kansiossa.

Ohjelma ei koske sinun tiedostoihisi, ei asenna mitään eikä käytä
kameraa. Ainoat asiat, jotka se kirjoittaa, ovat oma päivityksensä
ja pieni muistitiedosto, molemmat omaan kansioonsa.
