/* K.O & Friends page. Everything comes from `friends` in content.js. */
(() => {
  const D = window.KO, F = D.friends, N = F.next;
  const $ = s => document.querySelector(s);
  const esc = (s = '') => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ext = 'target="_blank" rel="noopener"';
  const p2 = n => String(n).padStart(2, '0');
  const date = N.date.split('-').reverse().join('.');
  const ig = (D.platforms.find(p => p.id === 'instagram') || {}).url;

  document.title = `K.O & Friends — Round ${N.round}`;
  $('#fBg').style.backgroundImage = `url('../${F.image}')`;
  $('#fNum').textContent = p2(N.round);
  $('#fMeta').innerHTML = [`Round ${N.round}`, date, N.time ? `Doors ${N.time}` : '', N.venue ? esc(N.venue) : 'Location soon'].filter(Boolean).join('<i>/</i>');
  $('#fCount').dataset.countdown = `${N.date}T${N.time || '00:00'}:00+02:00`;
  $('#fCount').innerHTML = '<span><b data-u="d">00</b>Days</span><span><b data-u="h">00</b>Hrs</span><span><b data-u="m">00</b>Min</span><span><b data-u="s">00</b>Sec</span>';
  $('#fCta').innerHTML = (N.tickets
    ? `<a class="btn" href="${N.tickets}" ${ext}>Get tickets</a>`
    : `<a class="btn" href="${ig}" ${ext}>Tickets soon / follow for the drop</a>`) +
    (ig ? `<a class="btn btn-ghost" href="${ig}" ${ext}>Follow K.O</a>` : '');

  const band = (N.lineup && N.lineup.length) ? [`Round ${N.round}`, ...N.lineup] : [`Round ${N.round}`, date, 'K.O & Friends', N.venue || 'Location soon'];
  const row = band.map(t => `<span>${esc(t)}</span>`).join('<i></i>') + '<i></i>';
  $('#fBand').innerHTML = `<div class="marquee-track">${row}${row}${row}</div>`;

  $('#fAbout').textContent = F.about;
  if (N.lineup && N.lineup.length) {
    $('#lineup').innerHTML = N.lineup.map((n, i) => `<li class="reveal" style="--d:${i * 80}ms"><span>${p2(i + 1)}</span><b>${esc(n)}</b></li>`).join('');
    $('#lineupInfo').innerHTML = [`Doors ${N.time}`, esc(N.venue), esc(N.address || '')].filter(Boolean).join('<i>/</i>');
  } else $('#lineupSec').remove();

  const rounds = [...F.past.map(r => ({ ...r, done: true })), { ...N, next: true }];
  $('#rounds').innerHTML = rounds.map((r, i) => {
    const tag = r.url ? `a href="${r.url}" ${ext}` : 'div';
    const when = r.date ? r.date.split('-').reverse().join('.') : '';
    return `<${tag} class="round reveal${r.next ? ' round-next' : ''}" style="--d:${i * 90}ms">
      <span class="round-n">${p2(r.round)}</span>
      <span class="round-main"><b>Round ${r.round}</b><small>${r.next ? [when, r.venue || 'Location soon'].join(' / ') : (when || 'Played')}</small></span>
      <span class="round-tag">${r.next ? 'Next' : r.url ? 'Watch' : 'Done'}</span>
    </${tag.split(' ')[0]}>`;
  }).join('');

  $('#bookingMail').href = 'mailto:' + D.email;
  $('#bookingMail').textContent = D.email;
  $('#bookingBtn').href = `mailto:${D.email}?subject=${encodeURIComponent('Booking request: K.O & Friends')}`;
  $('#year').textContent = new Date().getFullYear();
})();
