(function () {
  'use strict';

  const config = {
    endpoint: '',
    links: {
      '21-no': 'https://buy.stripe.com/aFa14q4DM9si4geecf9sk06',
      '21-shirt': '', '11-no': '', '11-shirt': '', '3-no': '', '3-shirt': ''
    },
    coupons: {
      VPXMXBCB: { type: 'discount', value: 50 },
      JU76FHD5: { type: 'free-shirt' }
    }
  };
  const races = {
    21: { name: 'Semimaraton 21K', no: 130, shirt: 160 },
    11: { name: 'Cros 11K', no: 110, shirt: 140 },
    3: { name: 'Cros Popular 3K', no: 90, shirt: 120 }
  };
  const form = document.querySelector('#payment-form');
  if (!form) return;
  const q = (selector) => document.querySelector(selector);
  const packageSelect = q('#package');
  const shirtOption = packageSelect.querySelector('option[value="shirt"]');
  const normalShirtLabel = shirtOption.textContent;
  let coupon = null;
  let preparedCheckoutUrl = '';
  const query = new URLSearchParams(location.search);
  let registration = null;
  try { registration = JSON.parse(localStorage.getItem('tlc_current_registration') || 'null'); } catch {}

  function attachRegistration() {
    const reference = query.get('registration') || registration?.reference || '';
    if (!reference) return;
    const banner = document.createElement('p');
    banner.className = 'registration-reference';
    banner.innerHTML = 'Înscriere <strong></strong>' + (registration?.name ? ' · <span></span>' : '');
    banner.querySelector('strong').textContent = reference;
    if (registration?.name) banner.querySelector('span').textContent = registration.name;
    document.querySelector('.payment-intro').appendChild(banner);
  }

  function selection() {
    const id = form.elements.race.value;
    const pack = packageSelect.value;
    const race = races[id];
    const freeShirt = coupon?.type === 'free-shirt';
    const base = freeShirt ? race.no : (pack === 'shirt' ? race.shirt : race.no);
    return { id, pack, race, base, freeShirt };
  }
  function update() {
    const selected = selection();
    const discount = coupon?.type === 'discount' ? Math.round(selected.base * coupon.value / 100) : 0;
    const total = selected.base - discount;
    q('#summary-name').textContent = selected.race.name + ' — ' + (selected.pack === 'shirt' ? (selected.freeShirt ? 'tricou gratuit' : 'cu tricou') : 'fără tricou');
    q('#base-price').textContent = selected.base;
    q('#discount-value').textContent = discount;
    q('#discount-row').hidden = !discount;
    q('#total-price').textContent = total;
    q('#hero-total').textContent = total;
    q('#shirt-fields').classList.toggle('visible', selected.pack === 'shirt');
  }
  function clearCoupon() {
    coupon = null;
    preparedCheckoutUrl = '';
    const oldPrefetch = document.querySelector('#stripe-checkout-prefetch');
    if (oldPrefetch) oldPrefetch.remove();
    shirtOption.textContent = normalShirtLabel;
    q('#coupon-message').textContent = '';
    q('#coupon-message').className = 'coupon-message';
    q('#payment-message').textContent = '';
    update();
  }

  function checkoutUrl(selected) {
    const checkoutPackage = selected.pack;
    const link = config.links[selected.id + '-' + checkoutPackage];
    if (!link) return '';
    const params = new URLSearchParams({ locale: 'ro' });
    if (coupon) {
      params.set('prefilled_promo_code', q('#coupon').value.trim().toUpperCase());
    }
    const reference = query.get('registration') || registration?.reference;
    if (reference) params.set('client_reference_id', reference.replace(/[^A-Za-z0-9_-]/g, ''));
    return link + '?' + params.toString();
  }

  function prepareStripeCheckout() {
    preparedCheckoutUrl = checkoutUrl(selection());
    let prefetch = document.querySelector('#stripe-checkout-prefetch');
    if (!preparedCheckoutUrl) {
      if (prefetch) prefetch.remove();
      return;
    }
    if (!prefetch) {
      prefetch = document.createElement('link');
      prefetch.id = 'stripe-checkout-prefetch';
      prefetch.rel = 'prefetch';
      prefetch.as = 'document';
      document.head.appendChild(prefetch);
    }
    prefetch.href = preparedCheckoutUrl;
  }

  form.addEventListener('change', () => { update(); if (coupon) prepareStripeCheckout(); });
  q('#coupon').addEventListener('input', () => {
    if (!q('#coupon').value.trim()) clearCoupon();
  });
  q('#apply-coupon').addEventListener('click', () => {
    const code = q('#coupon').value.trim().toUpperCase();
    const message = q('#coupon-message');
    coupon = config.coupons[code] || null;
    shirtOption.textContent = normalShirtLabel;
    if (!code) { clearCoupon(); return; }
    if (!coupon) {
      message.textContent = 'Cupon invalid sau expirat.';
      message.className = 'coupon-message message-error';
      update();
      return;
    }
    if (coupon.type === 'free-shirt') {
      packageSelect.value = 'shirt';
      shirtOption.textContent = '+ Tricou Gratuit';
      message.textContent = 'Cupon valid: primești tricoul gratuit. Alege croiala și mărimea.';
    } else {
      message.textContent = 'Cupon valid: reducere 50%.';
    }
    message.className = 'coupon-message message-ok';
    update();
    prepareStripeCheckout();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const selected = selection();
    const message = q('#payment-message');
    if (selected.pack === 'shirt' && (!q('#shirt-cut').value || !q('#shirt-size').value)) {
      message.textContent = 'Alege croiala și mărimea tricoului.';
      message.className = 'payment-message message-error';
      return;
    }
    const discount = coupon?.type === 'discount' ? Math.round(selected.base * coupon.value / 100) : 0;
    const payload = { race: selected.id, package: selected.pack, total: selected.base - discount, coupon: q('#coupon').value.trim().toUpperCase(), shirtCut: q('#shirt-cut').value, shirtSize: q('#shirt-size').value };
    if (config.endpoint) {
      try {
        const response = await fetch(config.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await response.json();
        if (!response.ok || !data.url) throw new Error();
        location.href = data.url;
      } catch {
        message.textContent = 'Plata nu a putut fi inițiată. Încearcă din nou.';
        message.className = 'payment-message message-error';
      }
      return;
    }
    const targetUrl = preparedCheckoutUrl || checkoutUrl(selected);
    if (targetUrl) {
      /* Stripe validează financiar codul și recalculează totalul. */
      location.href = targetUrl;
    }
    else {
      message.textContent = 'Linkul Stripe pentru această opțiune trebuie configurat.';
      message.className = 'payment-message message-error';
    }
  });
  if (races[query.get('race')]) form.elements.race.value = query.get('race');
  if (query.get('package') === 'shirt' || query.get('package') === 'no') packageSelect.value = query.get('package');
  attachRegistration();
  const incomingCoupon = query.get('coupon');
  if (incomingCoupon) {
    q('#coupon').value = incomingCoupon;
    q('#apply-coupon').click();
  } else update();
}());
