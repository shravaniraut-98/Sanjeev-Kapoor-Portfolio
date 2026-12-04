(() => {
  const main = document.querySelector('main');
  const dir = sessionStorage.getItem('slideDir');
  if (main && (dir === 'next' || dir === 'prev')) {
    main.classList.add(dir === 'next' ? 'slide-in-next' : 'slide-in-prev');
    sessionStorage.removeItem('slideDir');
  }

  const prevLink = document.querySelector('.side-arrow--prev');
  const nextLink = document.querySelector('.side-arrow--next');

  if (prevLink) {
    prevLink.addEventListener('click', () => sessionStorage.setItem('slideDir', 'prev'));
  }
  if (nextLink) {
    nextLink.addEventListener('click', () => sessionStorage.setItem('slideDir', 'next'));
  }

  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (event.key === 'ArrowLeft' && prevLink) {
      sessionStorage.setItem('slideDir', 'prev');
      window.location.href = prevLink.getAttribute('href');
    } else if (event.key === 'ArrowRight' && nextLink) {
      sessionStorage.setItem('slideDir', 'next');
      window.location.href = nextLink.getAttribute('href');
    }
  });

  // Interactive Recognition Box filters (Milestones page)
  const filterButtons = document.querySelectorAll('.recognition-filters .filter-pill');
  const cards = document.querySelectorAll('#recognition-list .recognition-card');
  const countLabel = document.getElementById('recognition-count');

  if (filterButtons.length && cards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

        let visible = 0;
        let firstShown = null;
        cards.forEach((card) => {
          const cats = (card.dataset.category || '').split(/\s+/);
          const match = selected === 'all' || cats.includes(selected);
          card.hidden = !match;
          if (match) {
            visible += 1;
            if (!firstShown) firstShown = card;
          }
        });

        if (firstShown && !Array.from(cards).some((c) => !c.hidden && c.open)) {
          firstShown.open = true;
        }
        if (countLabel) {
          countLabel.textContent = `${visible} verified ${visible === 1 ? 'honor' : 'honors'}`;
        }
      });
    });
  }

  // Simple, interactive & user-friendly background glow (follows pointer smoothly)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    let targetX = 50;
    let targetY = 40;
    let currentX = 50;
    let currentY = 40;
    let rafId = null;

    const animateBg = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      document.documentElement.style.setProperty('--bg-x', `${currentX.toFixed(2)}%`);
      document.documentElement.style.setProperty('--bg-y', `${currentY.toFixed(2)}%`);

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(animateBg);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('pointermove', (e) => {
      targetX = (e.clientX / window.innerWidth) * 100;
      targetY = (e.clientY / window.innerHeight) * 100;
      if (!rafId) rafId = requestAnimationFrame(animateBg);
    }, { passive: true });

    // Top scroll progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);

    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    // Live interactive flowing silk waves (no particles or dots)
    const canvas = document.createElement('canvas');
    canvas.className = 'live-bg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      let pointerX = 0.5;
      let pointerY = 0.5;
      let smoothX = 0.5;
      let smoothY = 0.5;
      let clickPulse = 0;

      window.addEventListener('pointermove', (e) => {
        pointerX = e.clientX / Math.max(1, width);
        pointerY = e.clientY / Math.max(1, height);
      }, { passive: true });

      window.addEventListener('pointerdown', () => {
        clickPulse = 1;
      }, { passive: true });

      const waves = [
        { baseY: 0.34, amp: 28, freq: 0.0032, speed: 0.0009, stroke: 'rgba(194, 89, 27, 0.14)', fill: 'rgba(194, 89, 27, 0.035)' },
        { baseY: 0.56, amp: 34, freq: 0.0025, speed: -0.0007, stroke: 'rgba(184, 134, 11, 0.14)', fill: 'rgba(184, 134, 11, 0.03)' },
        { baseY: 0.76, amp: 24, freq: 0.0038, speed: 0.0006, stroke: 'rgba(158, 68, 16, 0.10)', fill: 'rgba(158, 68, 16, 0.025)' }
      ];

      const tick = (now) => {
        smoothX += (pointerX - smoothX) * 0.06;
        smoothY += (pointerY - smoothY) * 0.06;
        clickPulse *= 0.94;

        ctx.clearRect(0, 0, width, height);

        for (let wIdx = 0; wIdx < waves.length; wIdx++) {
          const w = waves[wIdx];
          const centerY = height * w.baseY + (smoothY - 0.5) * 36 * (wIdx + 1) * 0.4;
          const dynamicAmp = w.amp + clickPulse * 24;
          const phase = now * w.speed + smoothX * 3.2;

          ctx.beginPath();
          ctx.moveTo(0, height);

          for (let x = 0; x <= width; x += 18) {
            const distFromPointer = Math.abs(x / Math.max(1, width) - smoothX);
            const pointerLift = Math.exp(-distFromPointer * distFromPointer * 14) * (smoothY - 0.5) * 48;
            const y = centerY + Math.sin(x * w.freq + phase) * dynamicAmp + pointerLift;
            ctx.lineTo(x, y);
          }

          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = w.fill;
          ctx.fill();

          // Crisp silk ribbon edge
          ctx.beginPath();
          for (let x = 0; x <= width; x += 18) {
            const distFromPointer = Math.abs(x / Math.max(1, width) - smoothX);
            const pointerLift = Math.exp(-distFromPointer * distFromPointer * 14) * (smoothY - 0.5) * 48;
            const y = centerY + Math.sin(x * w.freq + phase) * dynamicAmp + pointerLift;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = w.stroke;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }
  }
})();
