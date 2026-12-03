# ShiftGuard

![Deploy](https://github.com/Arazm1/ShiftGuard/actions/workflows/deploys.yml/badge.svg)

Minidemo siivousyrityksen työnjohtoon: kun siivooja sairastuu kesken päivän,
ShiftGuard ehdottaa sopivat sijaiset, perustelee miksi muut eivät käy ja
auttaa siirtämään vuoron, jos sijaista ei löydy.

**Demo:** https://arazm1.github.io/ShiftGuard/  (ei vaadi kirjautumista)


Kaikki nimet, asiakkaat ja osoitteet ovat sovelluksessa kuvitteellisia.

## Kokeile sovellusta näin

1. Ilmoita **Aino Virtanen** sairaaksi, jolloin **kaksi vuoroa** jää ilman tekijää.
2. Klikkaa aikajanalta **08–11**-vuoroa. Ainoa sopiva sijainen on Omar. Valitse hänet.
3. Klikkaa **12–15**-vuoroa. Klo 12 ei ole sopivaa sijaista. Valitse vapaa aika
   (12:30), jolloin Sara sopii, tai siirrä vuoro toiselle päivälle ja muokkaa
   asiakasviestiä.

**Palauta demo** aloittaa alusta. Sama ohje löytyy sovelluksen **Ohjeet**-painikkeesta.

## Ratkaistava ongelma

Aamun sairastumisilmoitus on työnjohdon yleisimpiä poikkeustilanteita. Paikkaava työntekijä
täytyy löytää nopeasti, ja samalla on muistettava osaaminen, työajat, päällekkäiset
vuorot, siirtymäajat ja viikkotuntirajat. Jos sopivaa sijaista ei ole, asiakkaalle
on ilmoitettava ja vuorolle löydettävä uusi aika.

**ShiftGuard** tekee tarkistukset työnjohtajan puolesta ja näyttää perustelut.
Päätöksen tekee kuitenkin aina työnjohto.

## Toiminnot

- **Päivän aikajana:** vuorot siivoojittain, työajat ja kattamattomat vuorot
  korostettuina.
- **Poissaolo:** siivoojan merkitseminen sairaaksi vapauttaa hänen vuoronsa.
- **Sijaisehdotukset:** sopivat sijaiset järjestyksessä (lyhin siirtymä, sitten
  vähiten viikkotunteja) ja hylättyjen syyt.
- **Poikkeus 1 – vapaa aika samana päivänä:** jos kukaan ei sovi, sovellus etsii
  saman päivän aloitusajat (15 min välein), joilla joku sopii.
- **Poikkeus 2 – siirto toiselle päivälle:** uusi päivä ja aika sekä muokattava
  asiakasviestiluonnos.
- **Tapahtumaloki** kaikista muutoksista.

### Sijaisen säännöt

| Sääntö | Esimerkkiperuste |
|---|---|
| Ei poissa | Poissa tänään |
| Osaa työtyypin | Ei osaamista: Ikkunanpesu |
| Vuoro mahtuu työaikaan | Työaika 08:00–16:00 |
| Ei päällekkäisiä vuoroja | Päällekkäin: 09:00–12:00 Asiakas F |
| Siirtymäaika riittää | Siirtymä Kaarela → Haaga vaatii 20 min, aikaa 0 min |
| Viikkotunnit eivät ylity | Viikkotunnit ylittyvät: 42/40 h |

Oletukset: siirtymä samalla alueella 0 min, lähialueelle 20 min, muuten 40 min.
`base` = viikolle jo kirjatut tunnit ilman tämän päivän vuoroja.

## Tärkeimmät valinnat

- **Säännöt erillään käyttöliittymästä.** `src/domain/rules.js` on puhdasta
  JavaScriptiä ilman Reactia, joten sen voi testata suoraan.
- **Jokainen hylkäys perustellaan.** Työnjohtaja näkee, miksi ehdotus on tämä,
  ja voi luottaa siihen.
- **Ihminen päättää.** Sovellus ehdottaa, mutta ei tee muutoksia itse.
- **Ei backendiä.** Selaimessa toimiva demo pitää julkaisun yksinkertaisena ja
  datan kuvitteellisena. Tietokantasuunnitelma on silti mukana *(ks. Tietomalli)*.
- **Oma aikajana kirjaston sijaan.** Valmiit kalenterikirjastot on tehty kuukausi-
  ja viikkonäkymiin, ja resurssiaikajana on niissä usein maksullinen.
**Teknologiat:** React, Vite, Tailwind, Vitest, GitHub Actions + GitHub Pages.

## Käynnistys

Vaatii Node.js 22:n tai uudemman.

    git clone https://github.com/Arazm1/ShiftGuard.git
    cd ShiftGuard
    npm install
    npm run dev       # kehityspalvelin, osoite näkyy terminaalissa
    npm test          # yksikkötestit
    npm run build     # tuotantoversio dist/-kansioon

> **Windows:** jos `npm test` antaa virheen "Cannot read properties of undefined
> (reading 'config')", avaa terminaali polusta, jonka asemakirjain on iso
> (`C:\...` eikä `c:\...`). Vitest lataa itsensä muuten kahdesti.

## Testaus

- **Yksikkötestit (12 kpl, Vitest):** jokainen sääntö erikseen sekä koko
  demoskenaario: Omar on ainoa sijainen klo 08–11, klo 12–15 kukaan ei sovi, ja
  vapaa aika löytyy klo 12:30 alkaen.
- **CI:** jokainen push `main`-haaraan ajaa lintin, testit ja buildin ennen
  julkaisua. Jos jokin epäonnistuu, vanha versio jää näkyviin.
- **Käsin:** koko työnkulku [selaimilla X ja Y] sekä mobiilileveydellä.

## Rakenne

    src/
      domain/rules.js         sijaissäännöt (findCandidates, findSlots)
      domain/rules.test.js    yksikkötestit
      data/data.js            kuvitteellinen esimerkkidata
      view/Page.jsx           tila ja toiminnot
      view/ReplacementPanel.jsx
      components/             aikajana, ohjeet, ylä- ja alatunniste
      utils/time.js           ajan muotoilu
    docs/                     ER-kaavio, relaatiokaavio ja schema.sql

## Tietomalli

Demo käyttää selaimen muistissa olevaa dataa. `docs/`-kansiossa on suunnitelma
oikean järjestelmän tietokannasta: [ER-kaavio](docs/ShiftGuard_Diagram.png),
[relaatiokaavio](docs/ShiftGuard_Relational_Schema.png) ja
[schema.sql](docs/schema.sql). `data.js` on yksinkertaistettu versio näistä
tauluista.

## Keskeneräiset asiat ja jatkokehitys

- Vain yksi päivä: toiselle päivälle siirrettäessä vapaita tekijöitä ei voi
  tarkistaa, joten uusi aika on ehdotus asiakkaalle.
- Saman päivän aikamuutoksesta ei laadita asiakasviestiä, vain lokimerkintä.
- Viestejä ei oikeasti lähetetä, eikä dataa tallenneta (sivun päivitys nollaa).
- Siirtymäajat ovat sääntö, eivät oikeita reittiaikoja.
- Ohjeikkuna ei rajaa Tab-näppäimen fokusta ikkunan sisään.
- Tulevaisuudessa: useamman päivän data, backend (schema valmiina), kirjautuminen
  roolien mukaan ja viestien lähetys tekstiviestillä tai sähköpostilla.


## Tekoälyn käyttö
Käytin apunani Claude AI suunnittelun, koodikatselmoinnin ja osan koodin generoimisessa. Ratkaisut ja lopullinen toteutus ovat kuitenkin omiani.