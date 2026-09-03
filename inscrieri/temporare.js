(() => {
  'use strict';
  const read = () => { try { return JSON.parse(localStorage.getItem('tlc_registrations_pending') || '[]'); } catch { return []; } };
  const text = (value) => value === undefined || value === null || value === '' ? '—' : String(value);
  function render() {
    const records = read().slice().reverse();
    const body = document.querySelector('#rows');
    body.replaceChildren();
    records.forEach((record) => {
      const shirt = record.package === 'shirt' ? [record.shirtCut, record.shirtSize].filter(Boolean).join(' / ') : '—';
      const values = [record.reference, record.name, record.email, record.phone, record.race ? `${record.race}K` : '', record.package === 'shirt' ? 'Cu tricou' : 'Fără tricou', shirt, record.coupon, `${record.calculatedTotal ?? record.total ?? '—'} lei`, record.paymentMethod === 'bank' ? 'Transfer bancar' : 'Card', record.status, record.createdAt ? new Date(record.createdAt).toLocaleString('ro-RO') : ''];
      const tr = document.createElement('tr');
      values.forEach((value) => { const td = document.createElement('td'); td.textContent = text(value); tr.appendChild(td); });
      body.appendChild(tr);
    });
    document.querySelector('#count').textContent = records.length;
    document.querySelector('#card-count').textContent = records.filter((r) => r.paymentMethod !== 'bank').length;
    document.querySelector('#bank-count').textContent = records.filter((r) => r.paymentMethod === 'bank').length;
    document.querySelector('#empty').hidden = records.length > 0;
    document.querySelector('#table-wrap').hidden = records.length === 0;
  }
  document.querySelector('#refresh').addEventListener('click', render);
  render();
})();
