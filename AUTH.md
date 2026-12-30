# FrameKit v11 — obavezna prijava

Landing, primjeri i pregled funkcija su javni. Free i Pro zahtijevaju račun. Server preusmjerava neprijavljenog korisnika na /account/index.html i nakon prijave vraća ga na odabranu Studio rutu. E-mail s jednokratnim kodom ujedno služi registraciji novog računa. Google je odabrani SSO provider.

## Lokalni test

Pokreni `python3 start.py --local` i otvori http://127.0.0.1:8080/ . Koristi testnu adresu npr. studio@example.test i unesi šest cifara iz terminala. Nema stvarne pošte i Google je isključen. Ovaj režim je samo za lokalni razvoj na loopback adresi. Nemoj ga prosljeđivati preko proxyja ili tunela.

## Postavljanje stvarne prijave

1. U Supabase Auth uključi Email i registraciju korisnika. Postavi OTP dužinu na 6, rok na 600 sekundi i podesi vlastiti SMTP. U predlošku Magic Link prikaži kod pomoću `{{ .Token }}`. Testiraj registraciju i ponovnu prijavu.
2. U Google Cloud kreiraj OAuth klijent za web i kao redirect URI unesi callback iz Supabase Google providera, obično https://PROJECT.supabase.co/auth/v1/callback . Client ID i secret unesi samo kod providera u Supabaseu. Aktiviraj Google.
3. Postavi Site URL za FrameKit i u Redirect URLs dodaj tačno https://studio.example.com/account/callback uz vlastitu domenu. Google koristi authorization code i PKCE. Callback i odredište moraju biti u istom tabu. Zaštićeni su svi Studio ulazi, uključujući sample i demo.
4. Postavi varijable procesa na serveru. Ne upisuj ih u javni frontend.

```sh
export FRAMEKIT_ORIGIN=https://studio.example.com
export SUPABASE_URL=https://PROJECT.supabase.co
export SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE
python3 -m pip install gunicorn
gunicorn --bind 127.0.0.1:8080 --workers 1 --threads 8 'start:production()'
```

5. Ispred aplikacije postavi HTTPS reverse proxy koji prosljeđuje originalni Host i sve putanje WSGI aplikaciji. Bez direktne isporuke Studio fajlova, cachea privatnih odgovora i logovanja kodova ili query parametara callbacka. Ograniči zahtjeve za prijavu na proxyju i kod providera. Ugrađeni brojač po REMOTE_ADDR iza proxyja može dijeliti limit između korisnika. Prilagodi ga infrastrukturi. Bez konfiguracije server se ne pokreće u stvarnom režimu.

## Administrator

Super-admin pristup je odvojen od korisničkih OTP sesija (`__Host-fk-admin` kolačić). U produkciji postavi `FRAMEKIT_ADMIN_EMAIL` i `FRAMEKIT_ADMIN_PASSWORD_HASH` (PBKDF2, generiši s `python3 admin_auth.py` — ne commituj vrijednosti). Na `/account/index.html` adresa administratora traži lozinku umjesto OTP-a; ostale adrese i dalje koriste kod. Nakon prijave otvara se `/admin/dashboard.html`. JSON: `GET /api/admin/stats`, `GET /api/admin/users`, `GET /api/admin/activity` (samo uz admin sesiju).

## Granice

- Serverske sesije traju do sat vremena. Odjava poništava trenutnu FrameKit sesiju, ne odjavljuje Google račun. Sesije, pokušaji i OTP kontekst čuvaju se u memoriji jednog procesa. Restart ih poništava. Za više procesa uvedi zajednički session store s atomskim operacijama. Nema automatskog osvježavanja ni trenutne provjere opoziva računa kod providera.
- Dizajn odabran prije prijave prenosi se u istom tabu. Ako se radi o medijima učitanim prije prijave, ponovo ih dodaj iz Studija nakon prijave.
- Projekti ostaju u IndexedDB odvojeno prema korisničkom ID-u. Odjava ne briše lokalne podatke. Ovo nije enkripcija niti izolacija za korisnike koji imaju pristup istom profilu preglednika i razvojnim alatima. Koristi zasebne profile na dijeljenim uređajima. Za rad na više uređaja potrebna je baza projekata s autorizacijom vlasništva.
- Staru zajedničku v10 bazu ne pripisujemo prvom prijavljenom korisniku. U v10 izvezi projekat u JSON na staroj adresi i uvezi u v11 pod svojim računom. Sačuvaj kopije prije promjene hosta.
- Free i Pro koriste istu prijavu. Pro ponuda je i dalje lokalno demonstracijska. Za naplatu poveži provjeru pretplate na serveru.
- Prije objave provjeri stvarni e-mail, Google consent, odbijanje dozvole, odjavu i povratak na odabranu kolekciju u ciljnom okruženju.

## Dokumentacija

- https://supabase.com/docs/guides/auth/auth-email-passwordless
- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://supabase.com/docs/guides/auth/sessions/pkce-flow
