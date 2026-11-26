/* ══════════════════════════════════════════════════════════════
   promo.js — Product Promotion Section
   · Animated counter stats (IntersectionObserver)
   · Video embed (YouTube iframe) toggle
   · Testimonials carousel (auto + manual)
   · CTA button feedback (toast)
══════════════════════════════════════════════════════════════ */

'use strict';

(function initPromo() {

  /* ══════════════════════════════════════════════
     ANIMATED STAT COUNTERS
  ══════════════════════════════════════════════ */
  const statNums = document.querySelectorAll('.stat-num');
  let countersStarted = false;

  function animateCounter(el, target, suffix) {
    const duration = 1800;
    const start    = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const val  = Math.round(ease * target);
      el.textContent = val.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersStarted) {
        countersStarted = true;
        statNums.forEach(el => {
          const target = parseInt(el.dataset.target, 10);
          const suffix = el.dataset.suffix || '';
          animateCounter(el, target, suffix);
        });
      }
    });
  }, { threshold: 0.4 });

  const statsSection = document.querySelector('.promo-stats');
  if (statsSection) statsObserver.observe(statsSection);

  /* ══════════════════════════════════════════════
     LOCAL PROMO VIDEO (images/canva.mp4)
  ══════════════════════════════════════════════ */
  const vpPlayBtn        = document.getElementById('vpPlayBtn');
  const videoPlaceholder = document.getElementById('videoPlaceholder');
  const videoEmbed       = document.getElementById('videoEmbed');
  const promoVideo       = document.getElementById('promoVideo');
  const videoCloseBtn    = document.getElementById('videoCloseBtn');

  if (vpPlayBtn && promoVideo) {
    vpPlayBtn.addEventListener('click', () => {
      videoPlaceholder.style.display = 'none';
      videoEmbed.style.display = 'block';
      promoVideo.play().catch(() => {});
      showToast('Playing Canva Pro walkthrough');
    });
  }

  if (videoCloseBtn && promoVideo) {
    videoCloseBtn.addEventListener('click', () => {
      promoVideo.pause();
      promoVideo.currentTime = 0;
      videoEmbed.style.display = 'none';
      videoPlaceholder.style.display = '';
    });
  }

  /* "Watch Video" secondary CTA */
  const ctaLearnBtn = document.getElementById('ctaLearnBtn');
  if (ctaLearnBtn) {
    ctaLearnBtn.addEventListener('click', () => {
      document.querySelector('.video-section').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => vpPlayBtn && vpPlayBtn.click(), 600);
    });
  }

  /* "Start Free Trial" CTA */
  const ctaBuyBtn = document.getElementById('ctaBuyBtn');
  if (ctaBuyBtn) {
    const defaultBuyHTML = ctaBuyBtn.innerHTML;
    ctaBuyBtn.addEventListener('click', () => {
      ctaBuyBtn.textContent = 'Trial Activated';
      ctaBuyBtn.classList.add('ordered');
      showToast('30-day Canva Pro trial activated');
      setTimeout(() => {
        ctaBuyBtn.innerHTML = defaultBuyHTML;
        ctaBuyBtn.classList.remove('ordered');
      }, 3500);
    });
  }

  /* ══════════════════════════════════════════════
     TESTIMONIALS CAROUSEL
  ══════════════════════════════════════════════ */
  const track     = document.getElementById('testimonialsTrack');
  const dotsWrap  = document.getElementById('tcDots');
  const prevBtn   = document.getElementById('tcPrev');
  const nextBtn   = document.getElementById('tcNext');

  if (!track) return;

  const cards = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoTimer = null;

  /* Build dots */
  const dots = [];
  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'tc-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    dots.push(dot);
  });

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    track.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }

  prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  startAuto();

})();
