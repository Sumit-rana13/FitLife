
(function () {
  'use strict';

  // --------------- HTML partials loader ---------------
  window.includeAll = function includeAll(cb) {
    const nodes = document.querySelectorAll("[data-include]");
    let left = nodes.length;
    if (!left) { cb && cb(); return; }

    nodes.forEach(el => {
      const file = el.getAttribute("data-include");
      fetch(file, { cache: "no-store" })
        .then(r => { if (!r.ok) throw new Error(file + " " + r.status); return r.text(); })
        .then(html => { el.outerHTML = html; })
        .catch(err => console.error("Include failed:", err))
        .finally(() => { if (!--left && cb) cb(); });
    });
  };

  // --------------- Helpers ---------------
  window.setYear = function setYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  };

  window.highlightActive = function highlightActive() {
    const current = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".site-header .nav-links a").forEach(a => {
      if (a.getAttribute("href") === current) a.classList.add("active");
    });
  };

  // --------------- App init ---------------
  document.addEventListener('DOMContentLoaded', () => {
    includeAll(async () => {
      highlightActive();
      setYear();


      const nav = document.querySelector(".nav");
      const toggle = document.getElementById("navToggle");

      if (toggle && nav) {
        toggle.addEventListener("click", () => {
          nav.classList.toggle("active");
        });
      }




      const homeForm = document.getElementById('homeSearch');
      const homeInput = document.getElementById('homeQuery');

      if (homeForm && homeInput) {
        homeForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const q = homeInput.value.trim().toLowerCase();
          if (!q) return;


          const go = (u) => { location.href = u; };
          if (/(personal|trainer|pt)/.test(q)) return go('services.html#personal-training');
          if (/(class|classes|group|hiit|yoga)/.test(q)) return go('services.html#group-classes');
          if (/(nutrition|diet|meal|food)/.test(q)) return go('services.html#nutrition');
          if (/(book|session|appointment)/.test(q)) return go('booking.html');


          location.href = 'services.html?q=' + encodeURIComponent(q);
        });
      }



      // --- HERO CAROUSEL ---
      (function initHeroCarousel() {
        const slides = document.getElementById('heroSlides');
        if (!slides) return;
        const prev = document.getElementById('heroPrev');
        const next = document.getElementById('heroNext');
        const dotsWrap = document.getElementById('heroDots');
        const items = Array.from(slides.querySelectorAll('.slide'));

        let index = 0;
        const slideW = () => slides.clientWidth;

        // dots
        items.forEach((_, i) => {
          const b = document.createElement('button');
          b.addEventListener('click', () => goTo(i));
          dotsWrap.appendChild(b);
        });

        function updateDots(i) {
          Array.from(dotsWrap.children).forEach((d, di) =>
            d.classList.toggle('active', di === i)
          );
        }

        function goTo(i) {
          index = (i + items.length) % items.length;
          slides.scrollTo({ left: index * slideW(), behavior: 'smooth' });
          updateDots(index);
        }

        prev?.addEventListener('click', () => goTo(index - 1));
        next?.addEventListener('click', () => goTo(index + 1));


        let tick;
        slides.addEventListener('scroll', () => {
          clearTimeout(tick);
          tick = setTimeout(() => {
            const i = Math.round(slides.scrollLeft / slideW());
            if (i !== index) { index = i; updateDots(index); }
          }, 80);
        });


        const AUTOPLAY_MS = 5000;
        if (AUTOPLAY_MS) {
          setInterval(() => goTo(index + 1), AUTOPLAY_MS);
        }

        // init
        updateDots(0);
      })();




      document.dispatchEvent(new Event('partials:loaded'));
    });
  });
})();
