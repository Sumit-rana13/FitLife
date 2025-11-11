
(function () {
  'use strict';

  // Fallback images/names if API has no images
  const IMG_BY_NAME = {
    'Personal Training': 'assets/images/service-pt.jpg',
    'Group Class': 'assets/images/service-class.jpg',
    'Group Classes': 'assets/images/service-class.jpg',
    'Meal Plan Consult': 'assets/images/service-meal.jpg',
    'Nutrition Consult': 'assets/images/service-meal.jpg',
    'Swimming': 'assets/images/service-swim.jpg',
    'Open Gym Day Pass': 'assets/images/service-gym.jpg',
    'Yoga Flow': 'assets/images/service-yoga.jpg'
  };

  // Optional fallback services if API not seeded yet
  const servicesFallback = [
    { id: 1, name: 'Personal Training', price: 59.99, category: 'Training' },
    { id: 2, name: 'Group Class', price: 19.99, category: 'Classes' },
    { id: 3, name: 'Swimming', price: 14.99, category: 'Facilities' },
    { id: 4, name: 'Meal Plan Consult', price: 39.99, category: 'Nutrition' }
  ];

  let SERVICES = [];

  function el(id) { return document.getElementById(id); }

  function setMinDate() {
    const d = el('bookingDate');
    if (!d) return;
    const today = new Date().toISOString().slice(0, 10);
    d.min = today;
    return today;
  }

  function populateTimeSlots() {
    const timeSel = el('timeSelect');
    if (!timeSel) return;
    const slots = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '15:00', '17:00', '18:30'];
    timeSel.innerHTML = '';
    for (const t of slots) {
      const o = document.createElement('option');
      o.value = t; o.textContent = t; timeSel.appendChild(o);
    }
  }

  async function fetchServices(q = '') {
    try {
      const r = await fetch('api/services.php?' + new URLSearchParams({ q }), { credentials: 'same-origin' });
      const j = await r.json();
      if (j && j.ok) return j.items || [];
    } catch (e) {
      console.warn('services API failed, using fallback:', e);
    }
    return servicesFallback;
  }

  async function populateServiceSelect() {
    const sel = el('serviceSelect');
    if (!sel) return;

    const qp = new URLSearchParams(location.search).get('service') || '';
    SERVICES = await fetchServices();

    sel.innerHTML = '';
    SERVICES.forEach(s => {
      const o = document.createElement('option');
      const price = Number(s.price) > 0 ? `AUD.${Number(s.price).toFixed(2)}` : 'Free';
      o.value = String(s.id);
      o.textContent = `${s.name} — ${price}`;
      sel.appendChild(o);
    });

    // Preselect from ?service=<name>
    if (qp) {
      const match = SERVICES.find(s => (s.name || '').toLowerCase() === qp.toLowerCase());
      if (match) sel.value = String(match.id);
    }
  }

  function renderBookingsTable(items) {
    const listEl = document.getElementById('bookingList');
    if (!listEl) return;

    if (!items || !items.length) {
      listEl.innerHTML = '<p class="muted">No bookings yet.</p>';
      return;
    }

    listEl.innerHTML = `
    <div class="t-head">
      <div>Service</div>
      <div>Trainer</div>
      <div>Date</div>
      <div>Time</div>
      <div>Status</div>
    </div>
    <div class="t-body">
      ${items.map(b => `
        <div class="row">
          <div>${b.service_name || '-'}</div>
          <div>${b.trainer || '-'}</div>
          <div>${b.date || '-'}</div>
          <div>${(b.time || '').toString().slice(0, 5) || '-'}</div>
          <div>${b.status || 'pending'}</div>
        </div>
      `).join('')}
    </div>`;
  }

  async function loadBookings() {
    const listEl = document.getElementById('bookingList');
    try {
      const r = await fetch('api/booking.php', { credentials: 'same-origin', cache: 'no-store' });
      const j = await r.json();
      if (j && j.ok && Array.isArray(j.items)) {
        renderBookingsTable(j.items);
      } else if (j && j.error === 'Unauthorized') {
        listEl.innerHTML = '<p class="muted">Login to see your bookings.</p>';
      } else {
        listEl.innerHTML = `<p class="msg error">${(j && j.error) || 'Failed to load bookings.'}</p>`;
      }
    } catch (e) {
      listEl.innerHTML = '<p class="msg error">Network error loading bookings.</p>';
    }

  }

  function wireBookingForm() {
    const form = el('bookingForm');
    const msg = el('booking_msg');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg && (msg.textContent = '');

      // service_id can come from name="service_id" or #serviceSelect
      const serviceIdStr = (form.service_id && form.service_id.value) || (el('serviceSelect') && el('serviceSelect').value) || '';
      const service_id = parseInt(serviceIdStr, 10);
      const trainer = (form.trainer && form.trainer.value) || (el('trainerSelect') && el('trainerSelect').value) || '';
      const date = (form.date && form.date.value) || (el('bookingDate') && el('bookingDate').value) || '';
      const t = (form.time && form.time.value) || (el('timeSelect') && el('timeSelect').value) || '';
      const time = /^\d{2}:\d{2}$/.test(t) ? `${t}:00` : t;
      const notes = (form.notes && form.notes.value) || (el('notes') && el('notes').value) || '';

      if (!service_id || !date || !time) {
        if (msg) { msg.textContent = 'Please select service, date and time.'; msg.className = 'msg error'; }
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      try {
        const j = await window.apiPost('api/booking.php', { service_id, trainer, date, time, notes });
        if (j.ok) {
          alert('Booking placed!');
          form.reset();
          const today = setMinDate();
          await loadBookings();
        } else {
          if (msg) { msg.textContent = j.error || 'Failed'; msg.className = 'msg error'; }
        }
      } catch (err) {
        if (msg) { msg.textContent = 'Network error. Try again.'; msg.className = 'msg error'; }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  async function init() {
    setMinDate();
    populateTimeSlots();
    await populateServiceSelect();
    wireBookingForm();
    await loadBookings();
  }


  document.addEventListener('DOMContentLoaded', init);
})();
