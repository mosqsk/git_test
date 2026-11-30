# Uređivanje stranice (upute za župnika i tajnicu)

Sve se uređuje na adresi **`/admin`** (npr. `https://zupa-sv-marije-magdalene.netlify.app/admin/`). Ništa se ne programira: upišete tekst, kliknete **Spremi** i za 1 do 2 minute promjena je na stranici.

## Prijava

1. Otvorite `/admin/` i kliknite **Prijava s GitHubom** (Sign in with GitHub).
2. Prvi put GitHub pita smije li se prijaviti u stranicu: potvrdite.
3. Lijevo odaberite što uređujete.

Za prijavu treba besplatan GitHub račun koji je dodan na repozitorij (vidi [hosting-and-domain.md](hosting-and-domain.md#who-can-log-in-to-admin)). Na mobitelu se možete prijaviti i skeniranjem QR koda s već prijavljenog računala (ikona korisnika → **Sign In with Mobile**).

Jezik sučelja prati jezik preglednika. Ako se ne prikaže hrvatski: ikona korisnika → Settings → Language.

## Što se gdje uređuje

| U izborniku | Što mijenja na stranici |
| --- | --- |
| **Obavijesti** | Župne obavijesti, 4 zadnje na naslovnici |
| **Tjedni listići** | Listić po nedjeljama, misne nakane, verzija za ispis |
| **Događaji (kalendar)** | Kalendar i „Sljedeći događaj” na naslovnici |
| **Postavke župe** | Naziv, logo, slika naslovnice, raspored misa, ispovijed, adresa, telefon, e-mail, radno vrijeme ureda, IBAN, društvene mreže |
| **Sakramenti** | Upute i potrebni dokumenti za svaki sakrament |
| **Prijavnice (obrasci)** | Mrežne prijavnice za prvu pričest i krizmu |
| **Zajednice i aktivnosti** | Zborovi, ministranti, vjeronauk, molitvene zajednice |
| **Crkve i kapele** | Popis crkava i kapela župe |
| **Svećenici** | Sadašnji i prijašnji svećenici (godine od/do upisujte kao 2022) |
| **Župne preporuke** | Kartice s poveznicama na dnu naslovnice |
| **Stranice** | Tekst stranice „O župi” |

## Objaviti obavijest (2 minute)

1. **Obavijesti → Novo** (New).
2. Upišite **Naslov**, **Kratki sažetak** (jedna do dvije rečenice) i po želji tekst i sliku.
3. Uključite **Istakni na naslovnici** ako je važno.
4. Kliknite **Spremi** (Save).

## Novi tjedni listić

1. Otvorite prošlotjedni listić i u izborniku odaberite **Dupliciraj** (Duplicate).
2. Promijenite naziv nedjelje, datume, **Misne nakane** (dan, vrijeme, nakana) i obavijesti.
3. Po želji priložite PDF. Spremite.
4. Za ispis: na stranici listića kliknite **Ispiši listić**. Listić se slaže na stranice veličine A5 (za knjižicu od presavijenog A4), s QR kodovima na stranicu listića, „O župi” i kalendar.

## Događaj u kalendaru

**Događaji (kalendar) → Novo**: naziv, početak, (završetak), mjesto. Vrijeme upisujte kao hrvatsko vrijeme, onako kako piše na oglasnoj ploči. Događaj se sam pojavi na naslovnici i u kalendaru, a nestane kad prođe.

## Raspored misa, kontakt, IBAN

**Postavke župe → Podaci o župi, mise i kontakt**. Promjena vrijedi na svim stranicama odjednom.

- Kod rasporeda misa označite **Dane na koje vrijedi**, da bi oznaka „Danas” bila točna.
- Kada upišete **IBAN**, na stranici Kontakt pojavi se odjeljak **Dar za župu** s gumbom „Kopiraj” i 2D barkodom za plaćanje mobitelom. Dok je IBAN prazan, odjeljak je skriven.

## Slika na naslovnici

**Postavke župe → Slika na vrhu naslovnice**. Najbolje vodoravna fotografija, barem 1600 px široka. Stranica je sama smanji i zatamni da naslov ostane čitljiv. Upišite i kratki opis slike (za slabovidne).

## Prijavnice (prva pričest, krizma)

- **Prijave su otvorene**: isključite kad su upisi završeni. Na stranici se tada prikaže vaša poruka i kontakt ureda.
- Pitanja, dijelove i tekstove možete mijenjati. Novo pitanje dodajte u odgovarajući dio.
- Svaka ispunjena prijava stiže e-mailom u župni ured, s priloženim **Word dokumentom** spremnim za ispis i s priloženim dokumentima (npr. krsni list). Sve prijave vide se i na Netlifyju pod **Forms**.

## Župne preporuke

**Župne preporuke**: dodajte karticu (naslov, kratki opis, poveznica, slika). Redoslijed mijenjate povlačenjem. Cijeli odjeljak možete sakriti bez brisanja kartica.

## Slike općenito

Slike se pri učitavanju **automatski smanjuju** (najviše 1600 px) i pretvaraju u WebP, pa ih možete slati izravno s mobitela.

## Što ne mijenjati

- **Grb biskupije** u podnožju je izvorna slika biskupije. Ne zamjenjujte ga precrtanom ili izmijenjenom verzijom.
- Ako nešto pođe po zlu, svaka izmjena je spremljena u povijesti repozitorija i može se vratiti. Javite se tehničkoj osobi.
