(() => {
  'use strict';

  const root = document.documentElement;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => motionQuery.matches;
  const random = (min, max) => min + Math.random() * (max - min);

  /* ---------- Snow and stars ----------
     EDIT: change the two "density" numbers for more or less snow and stars. */
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const SNOW_DENSITY = 11000; // pixels of screen per flake (higher = fewer)
  const STAR_DENSITY = 16000;
  let width = 0, height = 0, flakes = [], stars = [], frame = null, last = 0;

  const newFlake = (anywhere) => {
    const depth = Math.random();
    return {
      x: random(0, width),
      y: anywhere ? random(0, height) : -8,
      r: 0.6 + depth * 2.4,
      speed: 14 + depth * 38,       // pixels per second
      sway: random(6, 22),
      phase: random(0, Math.PI * 2),
      alpha: 0.2 + depth * 0.55
    };
  };

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const newWidth = canvas.clientWidth;
    const newHeight = canvas.clientHeight;
    // Phone address bars change the height while scrolling: keep the same sky then.
    const widthChanged = newWidth !== width;
    width = newWidth;
    height = newHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (widthChanged) {
      const area = width * height;
      flakes = Array.from({ length: Math.min(130, Math.round(area / SNOW_DENSITY)) }, () => newFlake(true));
      stars = Array.from({ length: Math.min(90, Math.round(area / STAR_DENSITY)) }, () => ({
        x: random(0, width),
        y: random(0, height),
        r: random(0.4, 1.3),
        phase: random(0, Math.PI * 2),
        rate: random(0.6, 2)
      }));
    }
    draw(last / 1000, 0);
  }

  function draw(time, delta) {
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#F9E8ED';
    for (const s of stars) {
      ctx.globalAlpha = 0.15 + 0.6 * Math.abs(Math.sin(time * s.rate + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFF8F5';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.speed * delta;
      if (f.y > height + 8) flakes[i] = newFlake(false);
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(time * 0.7 + f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    draw(now / 1000, delta);
    frame = requestAnimationFrame(tick);
  }

  function setSnow() {
    cancelAnimationFrame(frame);
    if (calm()) { draw(1, 0); return; }   // a still, quiet sky
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize);
  motionQuery.addEventListener?.('change', setSnow);
  resize();
  setSnow();

  /* ---------- Anniversary counter: counts up to the milestone ---------- */
  const counter = document.querySelector('.counter');
  const digits = counter.querySelector('.counter__digits');
  const months = Number(counter.dataset.months);
  const pad = (n) => String(n).padStart(2, '0');

  if (calm()) {
    digits.textContent = pad(months);
  } else {
    digits.textContent = pad(0);
    for (let n = 1; n <= months; n++) {
      setTimeout(() => { digits.textContent = pad(n); }, 1100 + n * (900 / months));
    }
  }

  /* ---------- Fade sections in as they appear ---------- */
  const reveals = document.querySelectorAll('.reveal');
  let observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
  }

  /* ---------- Open the surprise ---------- */
  const openButton = document.getElementById('openBtn');
  const letterSection = document.getElementById('letter');

  openButton.addEventListener('click', () => {
    const firstTime = !root.classList.contains('is-open');
    root.classList.add('is-open');
    if (firstTime) {
      burst(openButton, 14);
      reveals.forEach((el) => observer ? observer.observe(el) : el.classList.add('is-visible'));
    }
    // wait one frame so the section has a position to scroll to
    requestAnimationFrame(() => {
      letterSection.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      letterSection.focus({ preventScroll: true });
    });
  });

  /* ---------- Envelope ---------- */
  const envelope = document.getElementById('envelope');
  const note = document.getElementById('secret');
  const hint = document.getElementById('envelopeHint');
  const announce = document.getElementById('announce');

  envelope.addEventListener('click', () => {
    if (envelope.classList.contains('is-open')) return;
    envelope.classList.add('is-open');
    envelope.setAttribute('aria-expanded', 'true');
    envelope.setAttribute('aria-label', 'Envelope, opened');
    note.setAttribute('aria-hidden', 'false');
    announce.textContent = note.textContent.trim();
    hint.textContent = 'kept here, just for you';
    setTimeout(() => burst(envelope, 10), calm() ? 0 : 1100);
  });

  /* ---------- Hearts and sparkles ---------- */
  const SYMBOLS = ['♡', '♥', '✦', '✧'];
  const MAX_PARTICLES = 80;
  let alive = 0;

  function burst(element, count) {
    if (!element.animate) return;
    const box = element.getBoundingClientRect();
    const still = calm();

    for (let i = 0; i < count && alive < MAX_PARTICLES; i++) {
      const particle = document.createElement('span');
      particle.className = 'particle';
      particle.setAttribute('aria-hidden', 'true');
      particle.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] + '\uFE0E';
      particle.style.fontSize = random(14, 28) + 'px';
      document.body.appendChild(particle);
      alive++;

      const x = box.left + random(0.1, 0.9) * box.width - 10;
      const y = box.top + box.height / 2 - 10;
      const endX = x + (still ? 0 : random(-60, 60));
      const endY = y - (still ? 20 : random(90, 230));

      particle.animate([
        { transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: `translate(${endX}px, ${endY}px) scale(1) rotate(${still ? 0 : random(-30, 30)}deg)`, opacity: 0 }
      ], {
        duration: random(1400, 2300),
        delay: random(0, 250),
        easing: 'cubic-bezier(.2,.6,.3,1)',
        fill: 'both'
      }).onfinish = () => { particle.remove(); alive--; };
    }
  }

  const joyButton = document.getElementById('joyBtn');
  joyButton.addEventListener('click', () => burst(joyButton, 9));

  /* ---------- Stars in the closing sky ---------- */
  const sky = document.querySelector('.finale__stars');
  for (let i = 0; i < 36; i++) {
    const star = document.createElement('i');
    const size = random(1, 3) + 'px';
    star.style.cssText = `left:${random(2, 98)}%;top:${random(3, 75)}%;width:${size};height:${size};animation-delay:-${random(0, 3)}s`;
    sky.appendChild(star);
  }

  /* ---------- Gentle parallax on the landing screen ---------- */
  const hero = document.querySelector('.hero');
  let queued = false;
  window.addEventListener('scroll', () => {
    if (queued || calm()) return;
    queued = true;
    requestAnimationFrame(() => {
      hero.style.setProperty('--scroll', Math.min(window.scrollY, hero.offsetHeight));
      queued = false;
    });
  }, { passive: true });
})();
