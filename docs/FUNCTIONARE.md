# Cum funcționează fluxul

## Fluxul participantului

1. Participantul completează datele personale.
2. Alege cursa, pachetul și metoda de plată.
3. Opțional, aplică un voucher.
4. Acceptă regulamentul și politicile.
5. La apăsarea butonului de plată, serverul validează din nou toate datele, tariful și voucherul.
6. Serverul creează o înscriere cu starea `PENDING_PAYMENT` și o sesiune Stripe Checkout.
7. Browserul este trimis direct la Stripe.
8. După plată, Stripe apelează webhookul serverului.
9. Webhookul verifică semnătura, suma și referința, apoi marchează înscrierea `PAID`.
10. Numai după confirmarea webhookului se trimite e-mailul de confirmare.

Pentru transfer bancar, înregistrarea primește starea `BANK_TRANSFER_PENDING` și este confirmată manual după verificarea extrasului.

## Reguli importante

- Prețul nu se acceptă niciodată din browser; serverul îl recalculează.
- Voucherul este validat pe server și, dacă este Stripe Promotion Code, și de Stripe.
- O reîncărcare sau două evenimente webhook nu trebuie să creeze două înscrieri; `stripe_session_id` și `stripe_event_id` sunt unice.
- Datele temporare nu se șterg la simpla revenire din Stripe. Pot fi expirate automat după o perioadă stabilită.
- E-mailul se trimite după `checkout.session.completed` și numai când plata este confirmată.

## Starea prototipului

În codul actual, salvarea temporară este simulată prin `localStorage`. Pagina `inscrieri/temporare.html` afișează doar înregistrările din același browser și aceeași origine. În producție, apelurile `localStorage` vor fi înlocuite cu cereri către API.

## API recomandat

- `POST /api/registrations` — validează formularul, creează temporarul și sesiunea Stripe; întoarce `checkout_url`.
- `POST /api/stripe/webhook` — primește și verifică evenimentele Stripe.
- `GET /api/admin/registrations?status=pending` — listă administrativă protejată.
- `POST /api/admin/registrations/{id}/confirm-bank` — confirmare manuală a transferului.

Pagina administrativă trebuie protejată prin autentificare. Faptul că un fișier nu este legat în meniu nu reprezintă protecție.
