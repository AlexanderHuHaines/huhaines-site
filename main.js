// Builds the page from content.js.
// Videos stream from Bunny Stream (HLS): light on the page, up to 4K in fullscreen.
// Photolog photos load from Cloudinary (anything tagged "photolog").

const ICONS = {
  play: '<svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M3 15h18"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3" y="3" width="7.5" height="7.5"/><rect x="13.5" y="3" width="7.5" height="7.5"/><rect x="3" y="13.5" width="7.5" height="7.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5"/></svg>',
  fullscreen: '<svg viewBox="0 0 24 24"><path d="M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z"/></svg>'
};

const HOST = (BUNNY_HOST || '').replace(/^https?:\/\//, '').replace(/\/+$/, '');
const sidebar = document.getElementById('sidebar');
const feed = document.getElementById('feed');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Safari (Mac and iPhone) renders the printed-ink texture blurry, so it's left off there
if (/^((?!chrome|chromium|crios|android|edg).)*safari/i.test(navigator.userAgent)) document.documentElement.classList.add('no-ink');

// ---------- List / grid view (remembered on each visitor's browser) ----------
// phones open in grid view; computers in list view. A visitor's own choice is remembered and wins.
let VIEW = window.matchMedia && matchMedia('(max-width: 767px)').matches ? 'grid' : 'list';
try { const v = localStorage.getItem('view'); if (v === 'grid' || v === 'list') VIEW = v; } catch (e) {}
function setView(v) { VIEW = v; try { localStorage.setItem('view', v); } catch (e) {} route(); }

// ---------- Light / dark mode (remembered on each visitor's browser) ----------

function setMode(mode) {
  document.documentElement.classList.toggle('dark', mode === 'dark');
  try { localStorage.setItem('mode', mode); } catch (e) {}
}
try { if (localStorage.getItem('mode') === 'dark') document.documentElement.classList.add('dark'); } catch (e) {}

// ---------- Volume knob (right side) ----------

let VOLUME = 0.7;
try { const v = parseFloat(localStorage.getItem('volume')); if (!isNaN(v)) VOLUME = Math.min(1, Math.max(0, v)); } catch (e) {}

function applyVolume() {
  document.querySelectorAll('.portfolio-item video').forEach(v => { v.volume = VOLUME; v.muted = VOLUME === 0; });
}

function buildKnob() {
  const FOOT = 12; // % of the line at the bottom reserved for the point
  const wrap = document.createElement('span');
  wrap.className = 'volume';
  wrap.innerHTML = `
    <span class="vol-track" role="slider" tabindex="0" aria-label="Volume" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100">
      <span class="vol-thumb"></span>
      <span class="vol-number" aria-hidden="true"></span>
      <span class="vol-sign vol-plus" aria-hidden="true">+</span>
      <span class="vol-sign vol-minus" aria-hidden="true">−</span>
    </span>`;

  const track = wrap.querySelector('.vol-track');
  const thumb = wrap.querySelector('.vol-thumb');
  const number = wrap.querySelector('.vol-number');
  let fadeTimer;

  // The number appears while adjusting, then fades out over about 3 seconds.
  function showNumber() {
    clearTimeout(fadeTimer);
    number.classList.remove('fading');
    number.classList.add('shown');
  }
  function fadeNumber() {
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      number.classList.add('fading');
      number.classList.remove('shown');
    }, 150);
  }

  function render() {
    const pct = VOLUME * 100;
    // the crossbar only travels down to where the point begins (bottom 12% of the line)
    thumb.style.bottom = (FOOT + pct * (1 - FOOT / 100)) + '%';
    number.textContent = Math.round(pct);
    track.setAttribute('aria-valuenow', Math.round(pct));
  }
  function set(v) {
    VOLUME = Math.min(1, Math.max(0, Math.round(v * 100) / 100));
    try { localStorage.setItem('volume', VOLUME); } catch (e) {}
    applyVolume(); render();
  }
  function fromPointer(e) {
    const r = track.getBoundingClientRect();
    const foot = r.height * FOOT / 100;
    set((r.bottom - foot - e.clientY) / (r.height - foot));   // top = loud, just above the point = quiet
  }

  // Click anywhere on the line, or drag the marker up (louder) and down (quieter).
  let dragging = false;
  track.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true; track.setPointerCapture(e.pointerId); showNumber(); fromPointer(e); e.preventDefault();
  });
  track.addEventListener('pointermove', e => { if (dragging) fromPointer(e); });
  track.addEventListener('pointerup', () => { dragging = false; fadeNumber(); });
  track.addEventListener('pointercancel', () => { dragging = false; fadeNumber(); });
  track.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowRight'].includes(e.key)) { e.preventDefault(); showNumber(); set(VOLUME + 0.05); fadeNumber(); }
    if (['ArrowDown', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); showNumber(); set(VOLUME - 0.05); fadeNumber(); }
  });
  render();
  return wrap;
}

document.body.appendChild(buildKnob()); // volume sits at the top right

// ---------- Sidebar ----------

function renderSidebar(active) {
  const igLabel = INFO.instagram;
  let html = `
    <img class="site-logo" src="media/logo-pink.png" alt="${esc(INFO.name)}">
    <span class="line">${esc(INFO.name)}</span>
    ${INFO.role ? `<span class="line">${esc(INFO.role)}</span>` : ''}
    <span class="line">${esc(INFO.location)}</span>
    <span class="gap"></span>
    <span class="line">Email: <a href="mailto:${esc(INFO.email)}">${esc(INFO.email)}</a></span>
    <span class="line">Instagram: <a href="${esc(INFO.instagram)}" target="_blank" rel="noopener">${esc(igLabel)}</a></span>
    <span class="gap"></span>
    <nav class="sections">`;

  SECTIONS.forEach(sec => {
    const isActive = sec === active;
    // Clicking the open section again closes it
    html += `<a class="section-link${isActive ? ' active' : ''}" href="#${isActive ? '' : slug(sec.name)}">${esc(sec.name)}</a>`;
    if (isActive && sec.films) {
      html += '<div class="film-list">';
      sec.films.forEach((f, i) => {
        html += `<a class="film-link" href="#${slug(sec.name)}/${i}" data-index="${i}">${esc(f.title)}</a>`;
      });
      html += '</div>';
    }
  });
  html += '</nav>';
  const dark = document.documentElement.classList.contains('dark');
  html += `<span class="gap"></span><span class="gap"></span>
    <span class="mode-switch">Mode - <button data-mode="light" class="${dark ? '' : 'active'}">Light</button>/<button data-mode="dark" class="${dark ? 'active' : ''}">Dark</button></span>
    <span class="view-switch">View - <button data-view="list" class="${VIEW === 'list' ? 'active' : ''}" aria-label="List view">${ICONS.list}</button><button data-view="grid" class="${VIEW === 'grid' ? 'active' : ''}" aria-label="Grid view">${ICONS.grid}</button></span>
    <span class="gap"></span>
    <span class="line copyright">© ${new Date().getFullYear()} ${esc(INFO.name)}. All rights reserved.</span>`;
  sidebar.innerHTML = html;

  sidebar.querySelectorAll('.mode-switch button').forEach(b => b.addEventListener('click', () => {
    setMode(b.dataset.mode);
    sidebar.querySelectorAll('.mode-switch button').forEach(x => x.classList.toggle('active', x === b));
  }));

  sidebar.querySelectorAll('.view-switch button').forEach(b => b.addEventListener('click', () => { if (b.dataset.view !== VIEW) setView(b.dataset.view); }));

  sidebar.querySelectorAll('.film-link').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (VIEW === 'grid') { VIEW = 'list'; try { localStorage.setItem('view', 'list'); } catch (err) {} location.hash = a.getAttribute('href').slice(1); route(); return; }
    const target = document.getElementById('film-' + a.dataset.index);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    history.replaceState(null, '', a.getAttribute('href'));
  }));
}

// ---------- Hover preview: a silent snippet from the middle of the film ----------
// Desktop only. A small separate player sits over the thumbnail, so the real player stays untouched.
const CAN_HOVER = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
function hoverPreview(frame, url, skip, clip) {
  if (!CAN_HOVER || (!url && !clip)) return;
  let pv = null, timer = null, mid = 0, on = false;
  const make = () => {
    if (pv) return;
    pv = document.createElement('video');
    pv.className = 'hover-preview'; pv.muted = true; pv.playsInline = true; pv.loop = !!clip;
    pv.setAttribute('muted', ''); pv.setAttribute('aria-hidden', 'true');
    pv.addEventListener('playing', () => { if (on) pv.classList.add('on'); });
    frame.appendChild(pv);
    if (clip) { pv.preload = 'auto'; pv.src = clip; return; } // own 6-second clip: tiny, loads ahead, starts instantly
    pv.preload = 'auto';
    if (window.Hls && Hls.isSupported()) {
      const h = new Hls({ capLevelToPlayerSize: true, startLevel: 0, maxBufferLength: 8 });
      h.loadSource(url); h.attachMedia(pv); pv._hls = h;
    } else pv.src = url;
    pv.addEventListener('loadedmetadata', () => { mid = pv.duration ? pv.duration / 2 : 0; pv.currentTime = mid; if (on) pv.play().catch(() => {}); });
    pv.addEventListener('timeupdate', () => { if (mid && pv.currentTime > mid + 6) pv.currentTime = mid; });
  };
  // load the clip before the mouse gets there: as soon as the video is near the screen
  if (clip && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { make(); io.disconnect(); } }, { rootMargin: '400px' });
    io.observe(frame);
  }
  const start = () => {
    if (skip && skip()) return;
    on = true; make();
    if (clip) { pv.currentTime = 0; if (pv.readyState >= 2) pv.classList.add('on'); }
    else if (mid) pv.currentTime = mid;
    pv.play().catch(() => {});
  };
  frame.addEventListener('mouseenter', () => { clearTimeout(timer); if (clip) start(); else timer = setTimeout(start, 150); });
  frame.addEventListener('mouseleave', () => { clearTimeout(timer); on = false; if (pv) { pv.pause(); pv.classList.remove('on'); } });
  frame._stopPreview = () => { on = false; if (pv) { pv.pause(); pv.classList.remove('on'); } };
}

// ---------- Video player ----------

// iPhones (and iPads) play Apple's own HLS natively, which also gives the proper full-screen player
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function attachStream(video, url) {
  if (video.dataset.attached) return;
  video.dataset.attached = '1';
  if (IOS && video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = url;
  } else if (window.Hls && Hls.isSupported()) {
    const hls = new Hls({ capLevelToPlayerSize: true }); // light on the page, up to 4K fullscreen
    hls.loadSource(url);
    hls.attachMedia(video);
    video._hls = hls;
  } else {
    video.src = url; // older iPhones stream HLS natively
  }
}

function buildPhotos(film, index) {
  const item = document.createElement('div');
  item.className = 'portfolio-item photo-series';
  item.id = 'film-' + index;
  const photos = (film.photos || []).filter(Boolean);
  if (!photos.length) { item.hidden = true; return item; } // listed on the left, photos added later
  const img = (src, i) =>
    `<img src="${esc(src)}" alt="${esc(film.title)} ${i + 1}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">`;
  item.innerHTML = (film.layout === 'feature' && photos.length > 1
      ? img(photos[0], 0) + '<div class="photo-row">' + photos.slice(1).map((s, i) => img(s, i + 1)).join('') + '</div>'
      : photos.map(img).join('')) + (film.caption ? `<p class="photo-caption">${[].concat(film.caption).map(esc).join('<br>')}</p>` : '');
  item.querySelectorAll('img').forEach((im, i) => im.addEventListener('click', () => openViewer(photos, i)));
  // photos in a row share one height: each one's width follows its own shape
  item.querySelectorAll('.photo-row img').forEach(im => {
    const fit = () => { if (im.naturalWidth) im.style.flex = (im.naturalWidth / im.naturalHeight) + ' 1 0'; };
    im.complete ? fit() : im.addEventListener('load', fit);
  });
  return item;
}

// ---------- Full-screen photo viewer ----------
// Click a photo to see it full screen. Click again or press Esc to close; arrow keys move between photos.

const viewer = document.createElement('div');
viewer.className = 'photo-viewer';
viewer.innerHTML = '<img alt="">';
document.body.appendChild(viewer);
const viewerImg = viewer.querySelector('img');
let viewerList = [], viewerIndex = 0;

function openViewer(list, i) {
  viewerList = list; viewerIndex = i;
  viewerImg.src = list[i];
  viewer.classList.add('on');
  if (viewer.requestFullscreen) viewer.requestFullscreen().catch(() => {});
}
function closeViewer() {
  viewer.classList.remove('on');
  if (document.fullscreenElement === viewer) document.exitFullscreen().catch(() => {});
}
viewer.addEventListener('click', closeViewer);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && viewer.classList.contains('on')) viewer.classList.remove('on'); });
document.addEventListener('keydown', e => {
  if (!viewer.classList.contains('on')) return;
  if (e.key === 'Escape') closeViewer();
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { viewerIndex = (viewerIndex + 1) % viewerList.length; viewerImg.src = viewerList[viewerIndex]; }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { viewerIndex = (viewerIndex - 1 + viewerList.length) % viewerList.length; viewerImg.src = viewerList[viewerIndex]; }
});

function buildFilm(film, index) {
  if (film.photos) return buildPhotos(film, index);
  if (film.error) {
    const item = document.createElement('div');
    item.className = 'portfolio-item';
    item.id = 'film-' + index;
    item.innerHTML = `<div class="error-box"><span>${esc(film.error)}</span></div>`;
    return item;
  }
  const item = document.createElement('div');
  item.className = 'portfolio-item' + (film.crop ? ' crop' : '');
  item.id = 'film-' + index;

  const id = (film.bunny || '').trim();
  if (!id || !HOST) { item.hidden = true; return item; } // listed on the left, video added later

  const url = `https://${HOST}/${id}/playlist.m3u8`;
  const poster = film.poster || `https://${HOST}/${id}/thumbnail.jpg`;
  const t = esc(film.title);

  item.innerHTML = `
    <div class="video-shell">
      <div class="video-frame">
        <video poster="${esc(poster)}" preload="none" playsinline loop
               tabindex="0" role="button" aria-label="Play ${t}"></video>
        <img class="poster-img" src="${esc(poster)}" alt="" aria-hidden="true" decoding="async">
      </div>
      <div class="video-controls">
        <div class="controls-row">
          <button class="control-button play-button" aria-label="Play">${ICONS.play}</button>
          <input class="progress" type="range" min="0" max="1000" value="0" aria-label="Seek">
          <button class="control-button fullscreen-button" aria-label="Fullscreen">${ICONS.fullscreen}</button>
        </div>
      </div>
      <p class="video-title">${t}</p>
    </div>`;

  const shell = item.querySelector('.video-shell');
  const video = item.querySelector('video');

  // Fit the frame to the film's own shape, so there are no grey bars above/below
  const fit = (w, h) => { if (!film.crop && w && h && w / h >= 1) video.style.aspectRatio = w + ' / ' + h; };
  video.addEventListener('loadedmetadata', () => fit(video.videoWidth, video.videoHeight));

  // Thumbnail: if Bunny is slow or a request fails, keep retrying (1s, 2s, 4s, 8s, 16s, then every 30s)
  // with a fresh address each time, so a single failed load never leaves the box grey.
  const loadPoster = (tries = 0) => {
    const probe = new Image();
    probe.onload = () => {
      // re-apply the copy that loaded, in case the video's own first attempt failed
      if (!shell.classList.contains('started')) { video.removeAttribute('poster'); video.poster = probe.src; }
      const pi = item.querySelector('.poster-img'); if (pi && pi.src !== probe.src) pi.src = probe.src;
      fit(probe.naturalWidth, probe.naturalHeight);
    };
    probe.onerror = () => setTimeout(() => loadPoster(tries + 1), Math.min(1000 * 2 ** tries, 30000));
    // own copy first; if it ever fails, alternate with Bunny's thumbnail
    const src = (tries % 2 && film.poster) ? `https://${HOST}/${id}/thumbnail.jpg` : poster;
    probe.src = tries ? `${src}${src.includes('?') ? '&' : '?'}retry=${tries}-${Date.now()}` : src;
  };
  loadPoster();
  const playBtn = item.querySelector('.play-button');
  const progress = item.querySelector('.progress');
  const fsBtn = item.querySelector('.fullscreen-button');

  const frame = item.querySelector('.video-frame');
  hoverPreview(frame, url, () => shell.classList.contains('started'), film.preview);
  const play = () => { if (frame._stopPreview) frame._stopPreview(); attachStream(video, url); video.play().catch(() => {}); };
  const toggle = () => (video.paused ? play() : video.pause());

  video.addEventListener('click', toggle);
  video.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
  playBtn.addEventListener('click', toggle);

  video.volume = VOLUME; video.muted = VOLUME === 0;
  video.addEventListener('play', () => {
    // pause any other film, and fade its player and title away. (iPhones pause the other film by
    // themselves before this runs, so every other player is hidden here regardless.)
    window._lastPlay = { video, t: performance.now() };
    document.querySelectorAll('.portfolio-item video').forEach(v => {
      if (v === video) return;
      if (!v.paused) { v._byOther = true; v.pause(); }
      const sh = v.closest('.video-shell');
      if (sh && sh.classList.contains('started')) { sh.classList.remove('ui'); sh.classList.add('dormant'); }
    });
    shell.classList.remove('dormant');
    shell.classList.add('started');
    playBtn.innerHTML = ICONS.pause; playBtn.setAttribute('aria-label', 'Pause');
  });
  video.addEventListener('pause', () => { playBtn.innerHTML = ICONS.play; playBtn.setAttribute('aria-label', 'Play'); });

  // Player and title fade in (0.4s) when the film starts or the mouse moves over it,
  // and fade out after 2.5 seconds without movement while it plays. Paused = stays visible.
  let idle;
  const showUI = () => {
    if (!shell.classList.contains('started')) return;
    shell.classList.add('ui');
    clearTimeout(idle);
    if (!video.paused) idle = setTimeout(() => shell.classList.remove('ui'), 2500);
  };
  shell.addEventListener('mousemove', showUI);
  shell.addEventListener('touchstart', showUI, { passive: true });
  shell.addEventListener('mouseleave', () => { if (!video.paused || shell.classList.contains('dormant')) { clearTimeout(idle); shell.classList.remove('ui'); } });
  video.addEventListener('play', () => setTimeout(showUI, 0));
  video.addEventListener('webkitendfullscreen', () => { video.controls = false; video.removeAttribute('controls'); });
  video.addEventListener('pause', () => {
    clearTimeout(idle);
    if (video._byOther) { video._byOther = false; shell.classList.add('dormant'); shell.classList.remove('ui'); return; }
    // wait a moment: if another film starts right now (the iPhone way), stay hidden instead of showing
    setTimeout(() => {
      const lp = window._lastPlay;
      if (shell.classList.contains('dormant') || (lp && lp.video !== video && performance.now() - lp.t < 1500)) {
        shell.classList.add('dormant'); shell.classList.remove('ui'); return;
      }
      if (shell.classList.contains('started') && video.paused) shell.classList.add('ui');
    }, 120);
  });

  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    progress.value = pct * 10;
    progress.style.setProperty('--p', pct + '%');
  });
  progress.addEventListener('input', () => {
    if (video.duration) video.currentTime = (progress.value / 1000) * video.duration;
    progress.style.setProperty('--p', progress.value / 10 + '%');
  });

  // Full screen. If the browser refuses real full screen, the film fills the browser window instead.
  const fakeOn = () => { shell.classList.add('fake-fullscreen'); document.documentElement.classList.add('no-scroll'); };
  const fakeOff = () => { shell.classList.remove('fake-fullscreen'); document.documentElement.classList.remove('no-scroll'); };
  // iPhone: a film that is started without "playsinline" opens straight in the iPhone's full-screen player.
  // (iPhones don't allow web pages to put anything else full screen.)
  const iosFull = () => {
    video.removeAttribute('playsinline'); video.playsInline = false;
    video.addEventListener('webkitendfullscreen', () => {
      // back on the page: restore inline playing and make sure the iPhone's own controls don't stay on top of ours
      video.setAttribute('playsinline', ''); video.playsInline = true;
      video.controls = false; video.removeAttribute('controls');
      showUI();
    }, { once: true });
    if (frame._stopPreview) frame._stopPreview();
    attachStream(video, url);
    if (video.paused) video.play().catch(() => {});
    else if (video.webkitEnterFullscreen) { try { video.webkitEnterFullscreen(); } catch (e) {} }
  };
  const isIPhone = IOS && !shell.requestFullscreen && !shell.webkitRequestFullscreen;
  item._playFull = () => { if (isIPhone) { iosFull(); return; } fsBtn.click(); play(); };

  fsBtn.addEventListener('click', () => {
    if (isIPhone) { iosFull(); return; }
    attachStream(video, url);
    if (shell.classList.contains('fake-fullscreen')) { fakeOff(); return; }
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (shell.requestFullscreen) {
      shell.requestFullscreen().catch(() => {
        if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); else fakeOn();
      });
    } else if (shell.webkitRequestFullscreen) {
      shell.webkitRequestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen(); // iPhone
    } else {
      fakeOn();
    }
  });
  video.addEventListener('dblclick', e => { e.preventDefault(); fsBtn.click(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && shell.classList.contains('fake-fullscreen')) fakeOff(); });

  return item;
}

// ---------- Photolog ----------

async function renderPhotolog(box = feed) {
  if (!PHOTOLOG_CLOUD) {
    box.innerHTML = '<p class="note">Photolog coming soon.</p>';
    return;
  }
  box.innerHTML = '<p class="note">Loading…</p>';
  try {
    const res = await fetch(`https://res.cloudinary.com/${PHOTOLOG_CLOUD}/image/list/${PHOTOLOG_TAG}.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    const photos = (data.resources || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    box.innerHTML = '';
    if (!photos.length) { box.innerHTML = '<p class="note">No photos yet.</p>'; return; }
    // Loose three-column grid: each photo keeps its own shape and sits at the top of its row,
    // so the gaps underneath vary and it looks a little messy on purpose.
    const grid = document.createElement('div');
    grid.className = 'photolog-grid';
    const base = `https://res.cloudinary.com/${PHOTOLOG_CLOUD}/image/upload`;
    const full = photos.map(p => `${base}/f_auto,q_auto,w_2500/v${p.version}/${p.public_id}`);
    photos.forEach((p, i) => {
      const path = `v${p.version}/${p.public_id}`;
      const img = document.createElement('img');
      img.loading = i < 6 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.alt = 'Photolog';
      // f_auto converts iPhone HEIC to a web format; small versions keep the grid fast
      img.src = `${base}/f_auto,q_auto,w_800/${path}`;
      img.srcset = `${base}/f_auto,q_auto,w_500/${path} 500w, ${base}/f_auto,q_auto,w_800/${path} 800w, ${base}/f_auto,q_auto,w_1200/${path} 1200w`;
      img.sizes = '(max-width: 767px) 50vw, 25vw';
      if (p.width && p.height) { img.width = p.width; img.height = p.height; }
      img.addEventListener('click', () => openViewer(full, i));
      // date and time underneath, e.g. 01 01 2026 14 32 (when it was uploaded, in the visitor's time zone)
      const d = new Date(p.created_at);
      const pad = n => String(n).padStart(2, '0');
      const cell = document.createElement('div');
      cell.className = 'photolog-item';
      cell.appendChild(img);
      cell.insertAdjacentHTML('beforeend', `<p class="photolog-date">${pad(d.getDate())} ${pad(d.getMonth() + 1)} ${d.getFullYear()} ${pad(d.getHours())} ${pad(d.getMinutes())}</p>`);
      grid.appendChild(cell);
    });
    box.appendChild(grid);
  } catch (e) {
    box.innerHTML = '<p class="note">Photolog couldn\'t load.</p>';
  }
}

// ---------- Grid view: everything small, laid out like the Photolog, title underneath ----------
function renderGrid(section, box = feed) {
  const grid = document.createElement('div');
  grid.className = 'photolog-grid film-grid';
  section.films.forEach((f, i) => {
    const id = (f.bunny || '').trim();
    const src = f.poster || (f.photos && f.photos.filter(Boolean)[0]) || (id && HOST ? `https://${HOST}/${id}/thumbnail.jpg` : '');
    if (!src) return; // not uploaded yet
    const m = String(f.title).match(/^(.*?) - (.*)$/);
    const lines = m ? [m[1], m[2]] : [f.title];
    const cell = document.createElement('a');
    cell.className = 'photolog-item film-tile';
    cell.href = `#${slug(section.name)}/${i}`;
    cell.innerHTML = `<div class="tile-frame${f.crop ? ' crop' : ''}"><img src="${esc(src)}" alt="${esc(f.title)}" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async"></div>` +
      `<p class="tile-title">${lines.map(esc).join('<br>')}</p>`;
    // a thumbnail that fails to load tries again, then falls back to Bunny's
    const im = cell.querySelector('img'); let tries = 0;
    im.addEventListener('error', () => { if (tries > 6) return; tries++; setTimeout(() => {
      const alt = (tries % 2 && f.poster && id && HOST) ? `https://${HOST}/${id}/thumbnail.jpg` : src;
      im.src = `${alt}${alt.includes('?') ? '&' : '?'}retry=${tries}`; }, 1000 * tries); });
    if (!f.photos && ((id && HOST) || f.preview)) hoverPreview(cell.querySelector('.tile-frame'), id && HOST ? `https://${HOST}/${id}/playlist.m3u8` : '', null, f.preview);
    // clicking a video tile plays it full screen; leaving full screen lands on it in list view.
    // clicking a photo series opens it in list view.
    cell.addEventListener('click', e => {
      e.preventDefault();
      VIEW = 'list'; // only for this visit: the visitor's saved choice isn't changed
      history.replaceState(null, '', cell.getAttribute('href'));
      route();
      const item = document.getElementById('film-' + i);
      if (!item) return;
      if (item._playFull) item._playFull();
      else item.scrollIntoView({ block: 'center' });
    });
    grid.appendChild(cell);
  });
  box.appendChild(grid);
  if (!grid.children.length) box.insertAdjacentHTML('beforeend', '<p class="note">Coming soon.</p>');
}

// Grid view shows every section one after another, each with its name in bold at the top left.
function renderAllGrid(active) {
  SECTIONS.forEach(sec => {
    const block = document.createElement('section');
    block.className = 'grid-section';
    block.id = 'grid-' + slug(sec.name);
    block.innerHTML = `<h2 class="grid-heading">${esc(sec.name)}</h2>`;
    const inner = document.createElement('div');
    block.appendChild(inner);
    feed.appendChild(block);
    if (sec.photolog) renderPhotolog(inner); else renderGrid(sec, inner);
  });
  if (active && active !== SECTIONS[0]) {
    const t = document.getElementById('grid-' + slug(active.name));
    if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 50);
  }
}

// ---------- Measure the menu text ----------
// Photos and the Photolog are centred on the screen and made as wide as possible
// without touching the menu text, so we measure where the longest line of text ends.
function measureSide() {
  let right = 0;
  sidebar.querySelectorAll('.line, .section-link, .film-link, .mode-switch, .view-switch').forEach(el => {
    const r = document.createRange(); r.selectNodeContents(el);
    right = Math.max(right, r.getBoundingClientRect().right);
  });
  if (right > 0 && window.innerWidth > 767) {
    document.documentElement.style.setProperty('--side', Math.round(right + 32) + 'px');
  }
}
window.addEventListener('resize', measureSide);
if (document.fonts) document.fonts.ready.then(measureSide);

// ---------- Routing (#works, #commissions, #archive, #photolog) ----------

function route() {
  const [sectionSlug, filmIndex] = location.hash.replace('#', '').split('/');
  // No section open on first load: visitors click a section to open it.
  const section = SECTIONS.find(s => slug(s.name) === sectionSlug) || null;

  document.querySelectorAll('.portfolio-item video').forEach(v => v.pause());
  renderSidebar(section);
  measureSide();
  feed.innerHTML = '';
  window.scrollTo(0, 0);
  if (!section) return;

  if (VIEW === 'grid') { renderAllGrid(section); return; }
  if (section.photolog) { renderPhotolog(); return; }

  section.films.forEach((f, i) => feed.appendChild(buildFilm(f, i)));

  if (!feed.querySelector('.portfolio-item:not([hidden])')) {
    feed.insertAdjacentHTML('beforeend', '<p class="note">Videos coming soon.</p>');
  }
  if (filmIndex) {
    const target = document.getElementById('film-' + filmIndex);
    if (target && !target.hidden) setTimeout(() => target.scrollIntoView({ block: 'center' }), 50);
  }
}

window.addEventListener('hashchange', route);
route();

// ---------- Easter egg: click the bottom-left corner ----------

(function () {
  const spot = document.createElement('div');
  spot.className = 'egg-spot';
  spot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(spot);

  const screen = document.createElement('div');
  screen.className = 'egg-screen';
  screen.innerHTML = `
    <div class="egg-text">
      <p>An error has occurred. To continue:</p>
      <p class="egg-gap">Press any key to continue <span class="egg-cursor">_</span></p>
    </div>`;
  document.body.appendChild(screen);

  let open = false;
  function show() {
    document.querySelectorAll('.portfolio-item video').forEach(v => v.pause());
    screen.classList.add('on'); open = true;
  }
  function hide() { screen.classList.remove('on'); open = false; }

  spot.addEventListener('click', e => { e.stopPropagation(); show(); });
  document.addEventListener('keydown', e => { if (open) { e.preventDefault(); hide(); } }, true);
  screen.addEventListener('pointerdown', hide);   // clicking or tapping also continues (phones have no keyboard)
})();
