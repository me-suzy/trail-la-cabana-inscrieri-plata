# Listă pentru lansare

1. Alege hosting cu HTTPS și o componentă minimă de server (de exemplu PHP) plus MySQL/MariaDB, sau un serviciu backend echivalent.
2. Creează baza de date folosind `database/schema.sql`.
3. Configurează variabilele secrete în mediul hostingului, nu în repository.
4. Creează toate produsele/prețurile Stripe și codurile promoționale.
5. Implementează endpointul de creare a înscrierii și Checkout Session.
6. Implementează webhookul și verificarea semnăturii Stripe.
7. Configurează e-mailul tranzacțional.
8. Protejează pagina administrativă prin autentificare.
9. Testează în Stripe Test Mode: plată reușită, anulată, voucher valid/invalid, dublarea webhookului și transfer bancar.
10. Înlocuiește cheile de test cu cele live și repetă un test controlat.

## Variabile orientative

```text
DATABASE_URL=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
APP_BASE_URL=
MAIL_FROM=
```
