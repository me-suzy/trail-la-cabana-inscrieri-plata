(function () {
  'use strict';
  const form = document.querySelector('#registration-form');
  if (!form) return;
  const q = (selector) => document.querySelector(selector);
  const races = {
    21: { name: 'Semimaraton 21K', no: 130, shirt: 160 },
    11: { name: 'Cros 11K', no: 110, shirt: 140 },
    3: { name: 'Cros Popular 3K', no: 90, shirt: 120 }
  };
  const stripeLinks = {
    '21-no': 'https://buy.stripe.com/aFa14q4DM9si4geecf9sk06',
    '21-shirt': '', '11-no': '', '11-shirt': '', '3-no': '', '3-shirt': ''
  };
  const coupons = {
    VPXMXBCB: { type: 'discount', value: 50 },
    JU76FHD5: { type: 'free-shirt' }
  };
  let coupon = null;
  let couponCode = '';
  let packageBeforeFreeShirt = null;
  const defaultLockMessage = 'Continuarea este posibilă după completarea formularului și acceptarea regulamentului.';

  function reference() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return 'TLC26-' + Array.from(bytes, (byte) => chars[byte % chars.length]).join('');
  }
  function current() {
    const raceId = form.elements.race.value;
    const pack = form.elements.package.value;
    const race = races[raceId];
    const freeShirt = coupon?.type === 'free-shirt';
    const base = freeShirt ? race.no : race[pack];
    const discount = coupon?.type === 'discount' ? Math.round(base * coupon.value / 100) : 0;
    return { raceId, pack, race, freeShirt, base, discount, total: base - discount };
  }
  function update() {
    const selected = current();
    const needsShirt = selected.pack === 'shirt';
    q('#shirt-details').classList.toggle('show', needsShirt);
    q('#shirt-cut').required = needsShirt;
    q('#shirt-size').required = needsShirt;
    q('#summary-race').textContent = selected.race.name;
    q('#summary-package').textContent = needsShirt ? (selected.freeShirt ? 'tricou gratuit' : 'cu tricou') : 'fără tricou';
    q('#summary-base').textContent = selected.base;
    q('#registration-discount').textContent = selected.discount;
    q('#registration-discount-row').hidden = !selected.discount;
    q('#registration-total').textContent = selected.total;
    q('#summary-action').textContent = form.elements.paymentMethod.value === 'bank'
      ? 'Înregistrează transferul de ' + selected.total + ' lei'
      : 'Plătește ' + selected.total + ' lei cu cardul';
  }
  function removePreviousCouponEffect() {
    if (coupon?.type === 'free-shirt') {
      form.elements.package.value = packageBeforeFreeShirt || 'no';
      packageBeforeFreeShirt = null;
      q('#shirt-cut').value = '';
      q('#shirt-size').value = '';
    }
  }
  function applyCoupon() {
    const code = q('#registration-coupon').value.trim().toUpperCase();
    const message = q('#registration-coupon-message');
    const nextCoupon = coupons[code] || null;
    removePreviousCouponEffect();
    coupon = nextCoupon;
    couponCode = '';
    q('.summary-lock').textContent = defaultLockMessage;
    if (!code) { message.textContent = ''; message.className = ''; update(); return; }
    if (!coupon) { message.textContent = 'Cupon invalid sau expirat.'; message.className = 'error'; update(); return; }
    couponCode = code;
    if (coupon.type === 'free-shirt') {
      packageBeforeFreeShirt = form.elements.package.value;
      form.elements.package.value = 'shirt';
      message.textContent = 'Cupon valid: tricou oficial gratuit. Alege croiala și mărimea.';
    } else message.textContent = 'Cupon valid: reducere 50%.';
    message.className = 'ok';
    update();
  }
  function saveTemporary(record) {
    const key = 'tlc_registrations_pending';
    let rows = [];
    try { rows = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    rows.push(record);
    localStorage.setItem(key, JSON.stringify(rows));
    localStorage.setItem('tlc_current_registration', JSON.stringify(record));
  }
  function stripeUrl(record) {
    const link = stripeLinks[record.race + '-' + record.package];
    if (!link) return '';
    const params = new URLSearchParams({ locale: 'ro', client_reference_id: record.reference });
    if (record.coupon) params.set('prefilled_promo_code', record.coupon);
    return link + '?' + params.toString();
  }

  form.addEventListener('change', update);
  q('#registration-apply-coupon').addEventListener('click', applyCoupon);
  q('#registration-coupon').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); applyCoupon(); }
  });
  q('#registration-coupon').addEventListener('input', () => {
    if (!q('#registration-coupon').value.trim()) {
      removePreviousCouponEffect();
      coupon = null; couponCode = '';
      q('#registration-coupon-message').textContent = '';
      q('#registration-coupon-message').className = '';
      q('.summary-lock').textContent = defaultLockMessage;
      update();
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const selected = current();
    const record = {
      reference: reference(), createdAt: new Date().toISOString(),
      status: data.get('paymentMethod') === 'bank' ? 'BANK_TRANSFER_PENDING' : 'PENDING_PAYMENT',
      name: data.get('name').trim(), email: data.get('email').trim(), phone: data.get('phone').trim(),
      birthDate: data.get('birthDate'), gender: data.get('gender'), race: selected.raceId,
      package: selected.pack, coupon: couponCode, calculatedTotal: selected.total,
      shirtCut: data.get('shirtCut') || '', shirtSize: data.get('shirtSize') || '',
      paymentMethod: data.get('paymentMethod')
    };
    if (record.paymentMethod === 'bank') {
      saveTemporary(record);
      q('#bank-reference').textContent = record.reference;
      q('#bank-amount').textContent = selected.total + ' lei';
      q('#bank-email').textContent = record.email;
      q('#bank-result').classList.add('show');
      q('#bank-result').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const target = stripeUrl(record);
    if (!target) {
      q('.summary-lock').textContent = 'Linkul Stripe pentru această cursă și acest pachet trebuie configurat.';
      return;
    }
    saveTemporary(record);
    location.href = target;
  });
  const params = new URLSearchParams(location.search);
  if (races[params.get('race')]) form.elements.race.value = params.get('race');
  update();
}());
