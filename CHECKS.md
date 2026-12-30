# Provjere ove isporuke

- Pokrenuti su python3 verify.py i node test-studio.cjs. Node učitava skripte zajedno, provjerava odvajanje koncepata, lokalizaciju, formate, 112 kombinacija geometrije, dimenzije izbora, JSON i stvarno pakovanje i ponovno čitanje ZIP-a s testnim sadržajem. Renderer i DOM u tom testu su zamijenjeni probnim objektima.
- Preko servera otvori qa.html za 102 učitavanja i jedan Studio test sa stvarnim canvasom. Ovaj pregled nije mogao biti pokrenut u okruženju isporuke. Chromium nema instaliran izvršni fajl, a rezervni grafički prikaz nema dostupan lokalni socket.
- Testovi ne potvrđuju vizuelni kvalitet, fizičke uređaje, sve tipke, čitače ekrana ili tačnost naspram aktuelne aplikacije trgovine. Za to koristi STATUS.md i FrameKit-UI-Audit.md.
- Izvorni arhiv nije izmijenjen. Izvoz uključuje samo datoteke projekta, bez lokalnih korisničkih baza i slika drugih projekata.

## Raniji zapis uz ulazni ZIP

# Provjere paketa

U Chromiumu je automatizovano provjereno učitavanje 34 ulaza na širinama 390, 820 i 1440 CSS piksela. U svih 102 pregleda inicijalizovani su glavni elementi, očekivani početni dijalozi i provjerena je širina dokumenta s tolerancijom 2 px. To ne ispituje sve interakcije, unutrašnja odsijecanja, kvalitet svake slike ili ponašanje na fizičkim uređajima.

Vizuelno su pregledani početna mapa, mobilni wireframe i galerija pozadina. Nakon korekcije izbornika provjereno je učitavanje na 390 px. Završna snimka tog detalja nije potvrđena.

verify.py provjerava lokalne HTML i CSS reference, SVG sintaksu, ulaze iz pages.json i uz Node.js provjerava JavaScript sintaksu. Vanjske adrese, naplata, asistivne tehnologije, Safari i svaki pojedinačni izvoz nisu testirani ovom provjerom.

Za ručni pregled koristi matricu iz AI-RULES.md.
