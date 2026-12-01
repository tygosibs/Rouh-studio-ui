/* ==========================================================================
   Rouh Control Studio — RouhMotionEngine (Scroll Observer & 3D Mouse Tilt)
   File: js/rouh-motion.js
   ========================================================================== */

(function (global) {
  let observerInstance = null;

  const RouhMotionEngine = {
    init() {
      this.setupScrollObserver();
      this.setup3DTiltCards();
    },

    setupScrollObserver() {
      if (observerInstance) {
        observerInstance.disconnect();
      }

      const targets = document.querySelectorAll(
        '.product-card, .rouh-gallery-card, .hero-section, .artist-story, [data-rouh-reveal]'
      );

      if (typeof IntersectionObserver === 'undefined') {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
      }

      observerInstance = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
              setTimeout(() => {
                entry.target.classList.add('is-visible');
              }, Math.min(index, 6) * 90);
            }
          });
        },
        { threshold: 0.12 }
      );

      targets.forEach((el) => {
        el.classList.add('rouh-reveal');
        observerInstance.observe(el);
      });
    },

    setup3DTiltCards() {
      document.querySelectorAll('.product-card, .rouh-gallery-card').forEach((card) => {
        if (card.dataset.rouhTiltBound === 'true') return;
        card.dataset.rouhTiltBound = 'true';

        card.addEventListener('mousemove', (e) => {
          if (document.documentElement.getAttribute('data-tilt') !== 'on') return;
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const rotateX = (y / rect.height - 0.5) * -10;
          const rotateY = (x / rect.width - 0.5) * 10;
          card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        });
      });
    },

    setMotionStyle(styleName) {
      const allowed = ['none', 'smooth-up', 'slide-sides', 'zoom-in', 'flip-3d'];
      const next = allowed.includes(styleName) ? styleName : 'smooth-up';
      document.documentElement.setAttribute('data-motion', next);
      document.querySelectorAll('.rouh-reveal').forEach((el) => {
        el.classList.remove('is-visible');
        setTimeout(() => el.classList.add('is-visible'), 50);
      });
    },

    toggle3DTilt(isEnabled) {
      document.documentElement.setAttribute('data-tilt', isEnabled ? 'on' : 'off');
    },

    toggleShine(isEnabled) {
      document.documentElement.setAttribute('data-shine', isEnabled ? 'on' : 'off');
    },

    toggleSmoothScroll(isEnabled) {
      document.documentElement.style.scrollBehavior = isEnabled ? 'smooth' : 'auto';
    },
  };

  global.RouhMotionEngine = RouhMotionEngine;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => RouhMotionEngine.init());
    } else {
      RouhMotionEngine.init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
