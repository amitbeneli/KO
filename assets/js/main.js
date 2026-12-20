(() => {
  const D = window.KO, ICONS = window.KO_ICONS, AUTO = window.KO_AUTO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s = '') => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[id] || ''}"/></svg>`;
  const ext = 'target="_blank" rel="noopener"';
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>';
  // MP4 for Safari/iOS, WebM fallback for browsers without H.264
  const sources = src => `<source src="${src}" type="video/mp4"><source src="${src.replace(/\.mp4$/, '.webm')}" type="video/webm">`;
  const VID = 'assets/media/video/';
  const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  const norm = t => String(t).toLowerCase().replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z0-9]/g, '');

  /* ---------- platforms ---------- */
  const platformLinks = list => list.map(p => p.url
    ? `<a href="${p.url}" ${ext} aria-label="${p.name}" title="${p.name}">${icon(p.id)}</a>`
    : `<a aria-disabled="true" aria-label="${p.name} (coming soon)">${icon(p.id)}</a>`).join('');
  $('#heroPlatforms').innerHTML = platformLinks(D.platforms);
  $('#footPlatforms').innerHTML = platformLinks(D.platforms);

  // where each streaming platform searches, for releases without an exact link yet
  const STREAMING = [
    ['spotify', 'Spotify', q => `https://open.spotify.com/search/${q}`],
    ['applemusic', 'Apple Music', q => `https://music.apple.com/il/search?term=${q}`],
    ['beatport', 'Beatport', q => `https://www.beatport.com/search?q=${q}`],
    ['soundcloud', 'SoundCloud', q => `https://soundcloud.com/search?q=${q}`],
    ['deezer', 'Deezer', q => `https://www.deezer.com/search/${q}`],
    ['youtube', 'YouTube', q => `https://www.youtube.com/results?search_query=${q}`]
  ];

  /* ---------- merge the daily sync (exact links + hi-res covers) ---------- */
  const tidy = a => (a ? a.replace(/\bK\.?O\b(\s*\(IL\))?/g, 'K.O') : 'K.O');
  // "Parcels - Overnight (Broken Hill & K.O Remix)" belongs to the release "Overnight"
  const findRelease = t => {
    const n = norm(t.replace(/\(.*?\)/g, ' ')), full = norm(t);
    return D.releases.find(r => norm(r.title) === full) ||
      D.releases.find(r => norm(r.title).length >= 4 && (n.includes(norm(r.title)) || norm(r.title).includes(n)));
  };
  const attach = (r, platform, url, cover) => {
    r.links = r.links || {};
    if (!r.links[platform]) r.links[platform] = url;
    if (cover && (!r.cover || r.cover.startsWith('assets/'))) r.cover = cover;
  };
  (AUTO.releases || []).forEach(a => {
    const known = D.releases.find(r => norm(r.title) === norm(a.title));
    if (known) {
      known.links = { ...(a.links || {}), ...(known.links || {}) }; // hand-entered links win
      if (a.cover && (!known.cover || known.cover.startsWith('assets/'))) known.cover = a.cover;
      known.date = known.date || a.date;
    } else {
      D.releases.push({ title: a.title, artists: tidy(a.artists), date: a.date, year: +String(a.date).slice(0, 4) || null,
        cover: a.cover, links: a.links || {}, latest: true, featured: (Date.now() - Date.parse(a.date)) / 864e5 <= 45 });
    }
  });
  // links pasted into content.js `inbox`, resolved by the sync
  const inboxMixes = [];
  (AUTO.inbox || []).forEach(x => {
    const r = findRelease(x.title);
    if (r) attach(r, x.platform, x.url, x.cover);
    else if (x.platform === 'spotify') D.releases.push({ title: x.title, artists: 'K.O', cover: x.cover, links: { spotify: x.url }, latest: true });
    else inboxMixes.push({ title: x.title, by: 'SoundCloud', image: x.cover || 'assets/media/logo-ko.svg', url: x.url });
  });
  // SoundCloud uploads that are releases (e.g. the Overnight remix) link from that release
  (AUTO.soundcloud || []).forEach(t => { const r = findRelease(t.title); if (r) attach(r, 'soundcloud', t.url); });
  // newest first; a full date beats a bare year from the same year
  const when = r => r.date || (r.year ? String(r.year) : '');
  D.releases = D.releases.map((r, i) => [r, i]).sort((a, b) => when(b[0]).localeCompare(when(a[0])) || a[1] - b[1]).map(x => x[0]);

  const linksFor = r => {
    const q = encodeURIComponent(r.search || `K.O ${r.title}`);
    return STREAMING.map(([id, name, search]) => {
      const exact = r.links && r.links[id];
      return { id, name, url: exact || search(q), exact: !!exact };
    });
  };
  const mainLink = r => { const l = linksFor(r); return (l.find(x => x.exact && x.id === 'spotify') || l.find(x => x.exact) || l[0]).url; };
  const releaseIcons = r => linksFor(r).map(l =>
    `<a href="${l.url}" ${ext} aria-label="${esc(r.title)} on ${l.name}" title="${l.name}${l.exact ? '' : ' (search)'}">${icon(l.id)}</a>`).join('');

  /* ---------- releases ---------- */
  const cover = r => r.cover
    ? `<img src="${r.cover}" alt="${esc(r.title)} cover" width="640" height="640" loading="lazy">`
    : `<div class="cover-ph"><small>${esc(r.artists)}</small><b>${esc(r.title)}</b></div>`;

  const featured = D.releases.filter(r => r.featured).slice(0, 4);
  $('#featured').innerHTML = featured.map(r => `
    <article class="feat reveal">
      <a class="cover" href="${mainLink(r)}" ${ext} aria-label="Listen to ${esc(r.title)}">${cover(r)}</a>
      <div class="feat-body">
        <h3>${esc(r.title)}</h3>
        <span class="meta">${[r.subtitle || r.artists, r.label, r.year].filter(Boolean).map(esc).join('<i>/</i>')}</span>
        <div class="row">
          <a class="btn" href="${mainLink(r)}" ${ext}>${PLAY} Listen</a>
          <nav class="platforms" aria-label="Stream ${esc(r.title)}">${releaseIcons(r)}</nav>
        </div>
      </div>
    </article>`).join('');

  // under the cube: the newest release, one tap from playing
  if (featured[0]) {
    const np = $('#nowPlaying'), r = featured[0];
    np.href = mainLink(r);
    np.innerHTML = `<span class="now-tag">New</span><span class="now-title">${esc(r.title)}</span><span class="now-go">${PLAY} Listen</span>`;
  } else $('#nowPlaying').remove();

  if (featured.length > 1) {
    const nav = document.createElement('div');
    nav.className = 'carousel-nav';
    nav.innerHTML = '<button aria-label="Previous">←</button><button aria-label="Next">→</button>';
    $('#featured').after(nav);
    const track = $('#featured');
    nav.addEventListener('click', e => {
      const dir = e.target.closest('button') === nav.firstChild ? -1 : 1;
      track.scrollBy({ left: dir * track.firstElementChild.offsetWidth, behavior: 'smooth' });
    });
    const ends = () => {
      nav.firstChild.disabled = track.scrollLeft < 8;
      nav.lastChild.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    track.addEventListener('scroll', ends, { passive: true }); ends();
  }

  $('#releaseGrid').innerHTML = D.releases.filter(r => r.latest || !r.featured).slice(0, 12).map((r, i) => `
    <article class="rel reveal" style="--d:${i * 70}ms">
      <a class="cover" href="${mainLink(r)}" ${ext} aria-label="Listen to ${esc(r.title)}">${cover(r)}<span class="play">${PLAY}</span></a>
      <h3>${esc(r.title)}</h3>
      <p>${esc(r.subtitle || r.artists)}</p>
      <nav class="platforms rel-links" aria-label="Stream ${esc(r.title)}">${releaseIcons(r)}</nav>
    </article>`).join('');

  // a cover that fails to load (e.g. a CDN hiccup) falls back to the branded placeholder
  document.querySelectorAll('.cover img').forEach(img => img.addEventListener('error', () => {
    const t = img.alt.replace(/ cover$/, '');
    img.outerHTML = `<div class="cover-ph"><small>K.O</small><b>${esc(t)}</b></div>`;
  }, { once: true }));

  /* ---------- mixes: SoundCloud uploads that are not releases ---------- */
  const scNew = [];
  (AUTO.soundcloud || []).forEach(t => {
    if (findRelease(t.title)) return; // already linked from its release
    const mix = D.mixes.find(m => norm(t.title).includes(norm(m.title)));
    if (mix) { if (!mix.synced) { mix.url = t.url; mix.synced = true; } } // newest episode
    else if (scNew.length < 6) scNew.push({ title: t.title, by: 'SoundCloud / ' + t.date.slice(0, 4), image: t.cover || 'assets/media/logo-ko.svg', url: t.url });
  });
  D.mixes = scNew.concat(inboxMixes.filter(m => !scNew.some(n => n.url === m.url)), D.mixes);
  $('#mixList').innerHTML = D.mixes.map(m => `
    <a class="mix reveal" href="${m.url}" ${ext}>
      <img src="${m.image}" alt="" width="120" height="120" loading="lazy">
      <div><h3>${esc(m.title)}</h3><p>${esc(m.by)}</p></div>
      <span class="arrow">${ARROW}</span>
    </a>`).join('');

  /* ---------- about ---------- */
  // each word lights up as the paragraph scrolls through the screen (fx.js drives it)
  $('#aboutText').innerHTML = D.bio.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  $('#aboutText').setAttribute('aria-label', D.bio);
  $('#aboutMore').textContent = D.bioMore || '';
  $('#facts').innerHTML = [['Played', D.played], ['Supported by', D.support]].filter(x => x[1] && x[1].length)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v.map(x => `<span>${esc(x)}</span>`).join(' <i>/</i> ')}</dd></div>`).join('');

  const band = list => { const row = list.map(t => `<span>${esc(t)}</span>`).join('<i></i>') + '<i></i>'; return `<div class="marquee-track">${row}${row}</div>`; };
  $('#marquee1').innerHTML = band(D.support.length ? D.support : D.played);
  $('#marquee2').innerHTML = band(D.played);

  /* ---------- live: clips reel + shows ---------- */
  $('#reel').innerHTML = D.clips.map((c, i) => `
    <button class="clip reveal" style="--d:${i * 60}ms" data-video="${VID}${c.id}.mp4" data-poster="${VID}${c.id}.webp" aria-label="Play ${esc(c.title)} clip">
      <video poster="${VID}${c.id}.webp" muted loop playsinline preload="none">${sources(`${VID}${c.id}-loop.mp4`)}</video>
      <span class="clip-cap"><b>${esc(c.title)}</b><small>${esc(c.note || '')}</small></span>
      <span class="clip-play">${PLAY}</span>
    </button>`).join('');
  // a clip plays only while it is on screen
  const clipIo = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target.querySelector('video');
    if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
  }), { threshold: .35 });
  document.querySelectorAll('.clip').forEach(c => { c.querySelector('video').muted = true; clipIo.observe(c); c.addEventListener('click', () => { if (!c.closest('.dragged')) openFrom(c); }); });

  $('#liveList').innerHTML = D.live.map((l, i) => {
    const tag = l.url ? `a href="${l.url}" ${ext}` : 'div';
    return `<${tag} class="live-row reveal" style="--d:${i * 60}ms" data-img="${l.image || ''}">
      ${l.image ? `<img class="live-thumb" src="${l.image}" alt="" loading="lazy" width="96" height="96">` : ''}
      <span class="live-main"><b>${esc(l.title)}</b><small>${esc(l.note || '')}</small></span>
      ${l.url ? `<span class="arrow">${ARROW}</span>` : ''}
    </${tag.split(' ')[0]}>`;
  }).join('');
  const listed = D.live.map(l => norm(l.title));
  const also = D.played.filter(x => !listed.includes(norm(x)) && !/terms/i.test(x));
  if (also.length) $('#alsoPlayed').innerHTML = `<b>Also played</b> ${also.map(x => `<span>${esc(x)}</span>`).join(' <i>/</i> ')}`;

  /* ---------- photo strip ---------- */
  $('#strip').innerHTML = D.gallery.map(([g, w, h], i) => `
    <button class="shot" style="--d:${(i % 4) * 70}ms; aspect-ratio:${w}/${h}" data-image="assets/media/photos/${g}.webp" aria-label="Open photo ${i + 1}">
      <img src="assets/media/photos/${g}.webp" alt="K.O" width="${w}" height="${h}" loading="lazy" draggable="false">
    </button>`).join('');
  document.querySelectorAll('.shot').forEach(b => b.addEventListener('click', () => { if (!b.closest('.dragged')) openFrom(b); }));

  /* ---------- K.O & Friends ---------- */
  const F = D.friends, N = F.next;
  const fDate = N.date.split('-').reverse().join('.');
  const fIso = `${N.date}T${N.time || '00:00'}:00+02:00`;
  $('#heroFriends').innerHTML = `K.O &amp; Friends <i>/</i> Round ${N.round} <i>/</i> ${fDate.slice(0, 5)}`;
  $('#friendsCard').innerHTML = `
    <span class="fr-bg" data-drift="-34" style="background-image:url('${F.image}')"></span>
    <span class="fr-num" aria-hidden="true">${String(N.round).padStart(2, '0')}</span>
    <small>K.O presents</small>
    <strong class="fr-title">K.O &amp; Friends</strong>
    <span class="fr-meta">Round ${N.round}<i>/</i>${fDate}${N.venue ? `<i>/</i>${esc(N.venue)}` : ''}</span>
    <span class="count" data-countdown="${fIso}"><span><b data-u="d">00</b>Days</span><span><b data-u="h">00</b>Hrs</span><span><b data-u="m">00</b>Min</span><span><b data-u="s">00</b>Sec</span></span>
    <span class="btn">Enter Round ${N.round}</span>`;

  /* ---------- booking / footer ---------- */
  const mailto = `mailto:${D.email}?subject=${encodeURIComponent('Booking request: K.O')}&body=${encodeURIComponent('Event / venue:\nCity & country:\nDate:\nSet length:\nBudget:\n')}`;
  $('#bookingMail').href = 'mailto:' + D.email;
  $('#bookingMail').textContent = D.email;
  $('#bookingBtn').href = mailto;
  $('#bookingKicker').textContent = D.booking || '';
  if (D.pressKit) $('#pressKit').href = D.pressKit; else $('#pressKit').remove();
  $('#year').textContent = new Date().getFullYear();

  /* ---------- hero wall: every live clip stands as a tall screen, one is lit at a time ---------- */
  const wall = $('#wall'), hero = $('.hero'), bars = $('#wallBars'), cap = $('#wallCap');
  wall.innerHTML = D.clips.map((c, i) => `
    <button class="col" style="--i:${i}" data-video="${VID}${c.id}.mp4" data-poster="${VID}${c.id}.webp" aria-label="Play ${esc(c.title)} clip">
      <video poster="${VID}${c.id}.webp" muted loop playsinline preload="none">${sources(`${VID}${c.id}-loop.mp4`)}</video>
    </button>`).join('');
  bars.innerHTML = D.clips.map(c => `<button aria-label="Show ${esc(c.title)}"><i></i></button>`).join('');
  const cols = [...wall.children].map(el => ({ el, v: el.querySelector('video') }));
  const CN = cols.length, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 760px)'), mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const HOLD = 3600;
  let cur = -1, timer = 0, downX = null, moved = 0, held = false;
  const go = n => {
    cur = ((n % CN) + CN) % CN;
    cols.forEach((c, i) => {
      const on = i === cur;
      c.el.classList.toggle('on', on);
      c.v.muted = true;
      // on a wide screen the whole wall plays, on a phone only the clip on screen
      if (on || (wide.matches && !reduce)) c.v.play().catch(() => {}); else c.v.pause();
      bars.children[i].classList.toggle('on', on);
    });
    const c = D.clips[cur];
    cap.innerHTML = `<b>${esc(c.title)}</b>${c.note ? `<small>${esc(c.note)}</small>` : ''}`;
    cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
  };
  const auto = () => {
    clearInterval(timer);
    bars.classList.toggle('run', !reduce && !held);
    if (!reduce && !held) timer = setInterval(() => { if (scrollY < hero.offsetHeight && !document.hidden) go(cur + 1); }, HOLD);
  };
  const pick = n => { go(n); auto(); };
  bars.style.setProperty('--hold', HOLD + 'ms');
  go(0); auto();
  wide.addEventListener('change', () => go(cur));
  if (mouse) {
    cols.forEach((c, i) => c.el.addEventListener('pointerenter', () => { held = true; pick(i); }));
    wall.addEventListener('pointerleave', () => { held = false; auto(); });
  }
  [...bars.children].forEach((b, i) => b.addEventListener('click', () => pick(i)));
  wall.addEventListener('pointerdown', e => { downX = e.clientX; moved = 0; });
  addEventListener('pointermove', e => { if (downX !== null) moved = e.clientX - downX; });
  const release = () => {
    if (downX === null) return;
    downX = null;
    if (!mouse && Math.abs(moved) > 40) pick(cur + (moved < 0 ? 1 : -1));
  };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  wall.addEventListener('click', e => {
    const i = cols.findIndex(c => c.el === e.target.closest('.col'));
    if (i < 0 || Math.abs(moved) > 40) return;
    openFrom(cols[wide.matches ? i : cur].el);
  });
  wall.addEventListener('keydown', e => { if (e.key === 'ArrowRight') pick(cur + 1); else if (e.key === 'ArrowLeft') pick(cur - 1); });
  // the wall sinks and darkens as the page scrolls away from it
  if (!reduce) {
    let sp = -1;
    const onScroll = () => {
      const p = Math.round(Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1))) * 100) / 100;
      if (p !== sp) { sp = p; hero.style.setProperty('--sp', p); }
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- lightbox: always starts muted ---------- */
  const lb = $('#lightbox'), frame = $('#lbFrame'), sound = $('#lbSound');
  function openFrom(el) {
    const { video, poster, image } = el.dataset;
    if (!video && !image) return;
    frame.innerHTML = video
      ? `<video poster="${poster}" src="${video}" muted autoplay loop playsinline controls></video>`
      : `<img src="${image}" alt="">`;
    sound.hidden = !video;
    sound.textContent = 'Sound on';
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }
  let lastFocus = null;
  const close = () => {
    lb.hidden = true; frame.innerHTML = ''; document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  sound.addEventListener('click', () => {
    const v = frame.querySelector('video');
    v.muted = !v.muted; v.play();
    sound.textContent = v.muted ? 'Sound on' : 'Mute';
  });
  $('#lbClose').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the viewer
      const items = [...lb.querySelectorAll('button:not([hidden]), video')];
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
  });
  /* ---------- active chip ---------- */
  const chips = [...document.querySelectorAll('#chips a')];
  const secIo = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    chips.forEach(c => {
      const on = c.getAttribute('href') === '#' + en.target.id;
      c.classList.toggle('active', on);
      if (on) c.parentNode.scrollTo({ left: c.offsetLeft - (c.parentNode.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => secIo.observe(s));
})();
