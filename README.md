# Trail La Cabană — înscriere și plată

Repository separat pentru fluxul de înscriere și plată al competiției Trail La Cabană 2026. Interfața este HTML/CSS/JavaScript simplu, fără WordPress și fără framework.

## Ce conține

- `inscrieri/index.html` — formularul principal: participant, cursă, pachet, voucher și metodă de plată.
- `inscrieri/temporare.html` — vizualizator local de test, nelegat din formularul public.
- `plata/index.html` — versiunea anterioară a paginii de plată, păstrată pentru compatibilitate și comparație.
- `assets/registration.js` — tarife, vouchere, calcul și redirecționare Stripe.
- `assets/payment.js` — logica paginii de plată separate.
- `database/schema.sql` — schema recomandată pentru implementarea pe server.
- `docs/FUNCTIONARE.md` — fluxul complet și regulile aplicației.
- `docs/STRIPE.md` — configurarea Stripe, Payment Links și webhook.
- `docs/LANSARE.md` — ce trebuie configurat înainte de publicare.

## Pornire locală

Nu deschide paginile direct cu `file://`, deoarece stocarea locală poate fi izolată diferit de browser. Pornește un server în directorul repository-ului, de exemplu:

```bash
python -m http.server 4174
```

Apoi deschide `http://127.0.0.1:4174/`.

## Starea actuală

Prototipul salvează înscrierile temporare în `localStorage`, cheia `tlc_registrations_pending`. Aceasta nu este baza de date finală și nu este potrivită pentru producție. API-ul, baza de date, webhookul Stripe și e-mailul de confirmare trebuie implementate pe server conform documentației.

## Vouchere de test

- `VPXMXBCB` — reducere 50%; codul trebuie să existe și în Stripe.
- `JU76FHD5` — tricou gratuit; selectează pachetul cu tricou și solicită croiala/mărimea. Pentru procesarea finală trebuie configurată regula corespunzătoare pe server/Stripe.

Nu introduce chei secrete Stripe sau parole ale bazei de date în JavaScript ori în repository.
