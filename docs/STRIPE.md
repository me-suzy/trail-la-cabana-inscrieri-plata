# Configurarea Stripe

## Produse și prețuri

Sunt necesare prețuri sau Payment Links pentru cele șase combinații:

| Cursă | Fără tricou | Cu tricou |
|---|---:|---:|
| Semimaraton 21K | 130 RON | 160 RON |
| Cros 11K | 110 RON | 140 RON |
| Cros Popular 3K | 90 RON | 120 RON |

În prototip este configurat numai linkul `21-no`. Celelalte valori goale din `assets/registration.js` produc intenționat mesajul că linkul trebuie configurat.

## Reducerea de 50%

În Stripe se creează un Coupon de 50%, apoi un Promotion Code cu valoarea exactă `VPXMXBCB`. Codul trebuie să fie activ și permis pentru produsul/prețul folosit. Browserul îl poate precompleta, însă Stripe este autoritatea care îl validează.

## Tricou gratuit

Codul `JU76FHD5` modifică pachetul în interfață. Implementarea robustă recomandată este ca serverul să recalculeze prețul la nivelul taxei fără tricou, dar să păstreze în înregistrare croiala și mărimea. Nu trebuie avută încredere în modificarea făcută numai de JavaScript.

## Checkout creat de server

Varianta finală trebuie să creeze o Checkout Session prin API Stripe, nu să se bazeze exclusiv pe Payment Links. Serverul setează:

- produsele și suma calculată;
- `client_reference_id` egal cu referința înscrierii;
- e-mailul participantului;
- metadata minimă: ID înscriere, cursă, pachet, voucher;
- URL-urile de succes și anulare.

Cheia secretă Stripe rămâne exclusiv pe server. În browser poate exista numai cheia publicabilă, dacă va fi necesară.

## Webhook

Endpointul verifică semnătura cu `STRIPE_WEBHOOK_SECRET`. Pentru `checkout.session.completed`:

1. verifică dacă evenimentul nu a fost procesat;
2. identifică temporarul după `client_reference_id`;
3. verifică moneda și suma așteptată;
4. salvează identificatorii Stripe;
5. marchează înscrierea `PAID` într-o tranzacție;
6. consumă voucherul, dacă este cu utilizare unică;
7. trimite sau programează e-mailul de confirmare.
