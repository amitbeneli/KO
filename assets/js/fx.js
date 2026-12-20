/* K.O — motion shared by every page: the shutter between pages, scroll reveals, split headings,
   running bands, the red light that follows the pointer, tilt, drag-to-scroll strips and countdowns.
   Loads after the page has rendered its content. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- shutter: lifts on load (CSS), closes before moving to another page ---------- */
  const curtain = document.getElementById('curtain');
  let closing = [];
  if (curtain && !reduce) {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-nav]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      const [top, bottom] = curtain.querySelectorAll('i');
      const opt = { duration: 420, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' };
      closing = [
        top.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], opt),
        bottom.animate([{ transform: 'translateY(101%)' }, { transform: 'none' }], opt)
      ];
      setTimeout(() => { location.href = a.href; }, 430);
    });
    // coming back with the browser's back button: open the shutter again
    addEventListener('pageshow', e => { if (e.persisted) { closing.forEach(x => x.cancel()); closing = []; } });
  }

  /* ---------- headings split into letters ---------- */
  $$('[data-split]').forEach(el => {
    const text = el.textContent.trim();
    let n = 0;
    el.setAttribute('aria-label', text);
    el.classList.add('split');
    el.innerHTML = text.split(' ').map(word =>
      `<span class="wd" aria-hidden="true">${[...word].map(ch => `<span class="ch" style="--i:${n++}">${ch === '&' ? '&amp;' : ch}</span>`).join('')}</span>`).join(' ');
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .split, .strip').forEach(el => io.observe(el));

  /* ---------- countdown ---------- */
  $$('[data-countdown]').forEach(box => {
    const end = Date.parse(box.dataset.countdown);
    const put = (u, v) => { const el = box.querySelector(`[data-u="${u}"]`); const t = String(v).padStart(2, '0'); if (el && el.textContent !== t) el.textContent = t; };
    const run = () => {
      const left = Math.floor((end - Date.now()) / 1000);
      if (!(left > 0)) { box.hidden = true; return; }
      put('d', Math.floor(left / 86400)); put('h', Math.floor(left / 3600) % 24); put('m', Math.floor(left / 60) % 60); put('s', left % 60);
      setTimeout(run, 1000 - (Date.now() % 1000));
    };
    run();
  });

  /* ---------- drag sideways (photo strip, clips) ---------- */
  $$('.strip, .reel').forEach(row => {
    let down = false, x0 = 0, s0 = 0, moved = 0, v = 0, lx = 0, raf = 0;
    const glide = () => { // keep moving a little after the hand lets go
      if (Math.abs(v) < .3) return;
      row.scrollLeft -= v; v *= .94; raf = requestAnimationFrame(glide);
    };
    row.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return; // touch already scrolls natively
      down = true; moved = 0; x0 = lx = e.clientX; s0 = row.scrollLeft; v = 0; cancelAnimationFrame(raf);
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      moved = Math.abs(e.clientX - x0);
      if (moved > 5) row.classList.add('dragged');
      v = e.clientX - lx; lx = e.clientX;
      row.scrollLeft = s0 - (e.clientX - x0);
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (!reduce) glide();
      setTimeout(() => row.classList.remove('dragged'), 0); // after the click that follows
    });
  });

  /* ---------- image that follows the pointer over a list of shows ---------- */
  const rows = $$('.live-row[data-img]');
  if (fine && rows.length) {
    const fl = document.createElement('div');
    fl.className = 'live-float';
    fl.innerHTML = '<img alt="">';
    document.body.append(fl);
    const img = fl.firstChild;
    let tx = 0, ty = 0, x = 0, y = 0, on = false;
    rows.forEach(r => {
      r.addEventListener('pointerenter', () => { if (!r.dataset.img) return; img.src = r.dataset.img; fl.classList.add('on'); on = true; });
      r.addEventListener('pointerleave', () => { fl.classList.remove('on'); on = false; });
    });
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const follow = () => {
      if (on || fl.classList.contains('on')) {
        const dx = tx - x; x += dx * .14; y += (ty - y) * .14;
        fl.style.transform = `translate(${x}px, ${y}px) rotate(${clamp(dx * .08, -10, 10)}deg)`;
      } else { x = tx; y = ty; }
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }

  /* ---------- tilt covers toward the pointer ---------- */
  if (fine && !reduce) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.rel .cover, .feat .cover, .clip');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ty', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg');
      el.style.setProperty('--tx', ((e.clientY - r.top) / r.height - .5) * -12 + 'deg');
      if (!el.dataset.tilt) {
        el.dataset.tilt = 1;
        el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
      }
    }, { passive: true });
  }

  /* ---------- one frame loop: progress bar, pointer light, bands, lit words, parallax ---------- */
  const root = document.documentElement;
  const bar = document.getElementById('progress');
  const spot = document.querySelector('.spot');
  const bands = $$('.marquee');
  const words = $$('#aboutText .w'), aboutEl = document.getElementById('aboutText');
  const drift = $$('[data-drift]');
  const fab = document.getElementById('fab'), hero = document.querySelector('.hero'), booking = document.getElementById('booking');
  let mx = innerWidth / 2, my = innerHeight * .3, sx = mx, sy = my, lastY = scrollY, vel = 0, lit = -1;
  if (fine) addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  const frame = () => {
    const y = scrollY, vh = innerHeight;
    const max = root.scrollHeight - vh;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;

    if (spot && fine) {
      sx += (mx - sx) * .08; sy += (my - sy) * .08;
      spot.style.transform = `translate(${sx}px, ${sy}px)`;
    }

    // bands lean with the scroll and settle back
    vel += ((y - lastY) - vel) * .12; lastY = y;
    if (!reduce) {
      const skew = clamp(vel * .35, -9, 9).toFixed(2);
      bands.forEach(b => b.style.setProperty('--skew', skew + 'deg'));
    }

    if (aboutEl && words.length) {
      const r = aboutEl.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * .88 - r.top) / (r.height + vh * .38));
      const n = Math.round(p * words.length);
      if (n !== lit) { lit = n; words.forEach((w, i) => w.classList.toggle('on', i < n)); }
    }

    if (!reduce) drift.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 through the screen
      el.style.transform = `translate3d(0, ${(c * +el.dataset.drift).toFixed(1)}px, 0)`;
    });

    if (fab && hero) {
      const show = y > hero.offsetHeight * .8 && (!booking || booking.getBoundingClientRect().top > vh * .7);
      fab.classList.toggle('on', show);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
