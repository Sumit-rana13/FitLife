// js/dashboard.js
document.addEventListener('DOMContentLoaded', async () => {
  // 1) Block anonymous users (auto-redirect to login if not logged in)
  const me = await requireAuth();
  if (!me) return;

  // 2) Fill customer info from real session
  const info = document.getElementById('customerInfo');
  if (info) {
    info.innerHTML = `
      <input value="${me.full_name || ''}" disabled>
      <input value="${me.email}" disabled>
    `;
  }

  // 3) Demo orders (reuse your localStorage fallback if you want)
  const ORDERS = JSON.parse(localStorage.getItem('fitlife_orders') || '[]');
  const orders = ORDERS.length ? ORDERS : [
    {name:'Personal Training Session', date:'2025-10-11', price:59.99, img:'assets/images/service-pt.jpg'},
    {name:'Full Day Meal Plan',       date:'2025-09-21', price:39.99, img:'assets/images/service-meal.jpg'},
    {name:'Online Training Session',  date:'2025-08-02', price:52.99, img:'assets/images/service-guides.jpg'}
  ];
  const ordersTable = document.getElementById('ordersTable');
  if (ordersTable) {
    ordersTable.innerHTML = orders.map(o => `
      <div class="row img-row">
        <img src="${o.img}" alt="">
        <span>${o.name}</span>
        <span>${new Date(o.date).toLocaleDateString()}</span>
        <span>AUD.${Number(o.price).toFixed(2)}</span>
      </div>
    `).join('');
  }

  // 4) Feedback form -> API (IDs ke hisaab se selectors fix)
  const fbForm = document.getElementById('feedbackForm');
  if (fbForm) {
    fbForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const ratingEl   = document.getElementById('fbRating');
      const categoryEl = document.getElementById('fbCategory');
      const commentEl  = document.getElementById('fbComment');
      const msgEl      = document.getElementById('fb_msg');

      const rating   = +ratingEl.value;
      const category = categoryEl.value;
      const comment  = commentEl.value.trim();

      try {
        const j = await apiPost('api/feedback.php', { rating, category, comment });
        if (j.ok) {
          if (msgEl) { msgEl.textContent = 'Thanks for your feedback!'; msgEl.classList.add('success'); }
          fbForm.reset();
          alert('Thanks for the feedback!');
        }
      } catch (err) {
        alert(err.message || 'Failed to submit feedback');
      }
    });
  }
});
