'use strict';

// ── State ─────────────────────────────────────────────────────────────────────

let map;
let galIdx = 0;
let currentAptIdx = -1;
let markers = {};
let proxLayers = [];
let proxPoiMarkers = {};
let utfprPoiLayers = [];
let utfprPoisLoaded = false;
let utfprPoisVisible = false;

let apts = [];

// ── View mode & filters & favorites ──────────────────────────────────────────
let viewMode = 'map'; // 'map' | 'list' | 'favs'
let filterState = { price: null, rooms: null, furnished: null };
let favorites = new Set(JSON.parse(localStorage.getItem('meupae_favs') ?? '[]'));

// ── Boot ──────────────────────────────────────────────────────────────────────

// O "async" transforma a função em assíncrona:
// permite usar "await" dentro dela para esperar respostas de rede
document.addEventListener('DOMContentLoaded', async () => {
  initMap();
  addUTFPRMarker();
  loadUTFPREntrances();
  addMapLegend();
  initLightboxListeners();
  initHeaderNav();
  initMobile();
  initFilters();
  initViewToggle();

  apts = await fetchApartments();

  apts.forEach(addAptMarker);
  updateAptCount();
  updateFavUI();
});

// ── Supabase fetch ────────────────────────────────────────────────────────────

async function fetchApartments() {
  // Se o supabase.js ainda não tem credenciais reais, usa o data.js local
  const configured =
    typeof db !== 'undefined' &&
    typeof SUPABASE_URL !== 'undefined' &&
    !SUPABASE_URL.includes('COLE_SUA');

  if (!configured) {
    console.info('Supabase não configurado — usando data.js local.');
    return APARTMENTS; // array de data.js
  }

  // Busca todos os apartamentos, ordenados pelo total (aluguel + condomínio)
  const { data, error } = await db
    .from('apartments')
    .select('*')
    .order('rent', { ascending: true });

  if (error) {
    // Se der erro de rede/banco, cai no fallback sem quebrar o site
    console.warn('Erro ao buscar do Supabase, usando data.js:', error.message);
    return APARTMENTS;
  }

  // data pode ser um array vazio se o banco ainda não tem registros
  return data.length ? data : APARTMENTS;
}

// ── Map setup ─────────────────────────────────────────────────────────────────

let legendEl = null;

function initMap() {
  map = L.map('map', { zoomControl: true }).setView([UTFPR.lat, UTFPR.lng], 14);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);
}

function addMapLegend() {
  const ctrl = L.control({ position: 'bottomleft' });
  ctrl.onAdd = () => {
    legendEl = L.DomUtil.create('div', 'map-legend');
    legendEl.innerHTML = `
      <div class="legend-item"><span class="legend-utfpr">🎓</span> UTFPR (centro)</div>
      <div class="legend-item"><span class="legend-utfpr" style="font-size:.9rem">🚪</span> Entrada UTFPR</div>
      <div class="legend-item"><span class="legend-dot pharm"></span> Farmácia</div>
      <div class="legend-item"><span class="legend-dot mkt"></span> Mercado</div>
    `;
    return legendEl;
  };
  ctrl.addTo(map);
}

function addUTFPRMarker() {
  const icon = L.divIcon({
    className: '',
    html: `<div class="utfpr-pin" title="${UTFPR.name}">🎓</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });

  L.marker([UTFPR.lat, UTFPR.lng], { icon, zIndexOffset: 1000 })
    .addTo(map)
    .bindTooltip(`<strong>${UTFPR.name}</strong>`, {
      direction: 'top',
      offset: [0, -22],
      className: '',
    });
}

async function loadUTFPREntrances() {
  const query = `
    [out:json][timeout:20];
    (
      node["barrier"="gate"](around:600,${UTFPR.lat},${UTFPR.lng});
      node["entrance"](around:600,${UTFPR.lat},${UTFPR.lng});
      node["barrier"="entrance"](around:600,${UTFPR.lat},${UTFPR.lng});
    );
    out body;
  `;
  try {
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    const nodes = data.elements ?? [];

    // Deduplicate by proximity (some nodes may overlap)
    const seen = [];
    nodes.forEach(n => {
      if (!n.lat || !n.lon) return;
      const tooClose = seen.some(s => haversine(s.lat, s.lng, n.lat, n.lon) < 0.02);
      if (tooClose) return;
      seen.push({ lat: n.lat, lng: n.lon });

      const label = n.tags?.name ?? n.tags?.ref ?? 'Entrada UTFPR';
      addUTFPREntranceMarker(n.lat, n.lon, label);
    });

    // If OSM has no entrance nodes mapped, fall back to the known entrances
    if (seen.length === 0) addUTFPRFallbackEntrances();
  } catch {
    addUTFPRFallbackEntrances();
  }
}

function addUTFPRFallbackEntrances() {
  // Known entrances derived from campus layout (Av. Alberto Carazzai + Rua lateral)
  const entrances = [
    { lat: -23.18575, lng: -50.65650, label: 'Entrada Principal — Av. Alberto Carazzai' },
    { lat: -23.18700, lng: -50.65535, label: 'Entrada Secundária' },
  ];
  entrances.forEach(e => addUTFPREntranceMarker(e.lat, e.lng, e.label));
}

function addUTFPREntranceMarker(lat, lng, label) {
  const icon = L.divIcon({
    className: '',
    html: `<div class="utfpr-gate-pin" title="${label}">🚪</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
  L.marker([lat, lng], { icon, zIndexOffset: 900 })
    .addTo(map)
    .bindTooltip(`<strong>${label}</strong>`, { direction: 'top', offset: [0, -18] });
}

function addAptMarker(apt) {
  const icon = L.divIcon({
    className: '',
    html: `<div class="apt-pin ${apt.priority}">${apt.id}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  const marker = L.marker([apt.lat, apt.lng], { icon }).addTo(map);
  markers[apt.id] = marker;

  // hover tooltip
  const total = calcTotal(apt);
  const hasPhoto = apt.photos && apt.photos.length;
  const imgHTML = hasPhoto
    ? `<div class="tt-apt-img-wrap">
         <img class="tt-apt-img" src="${apt.photos[0]}" alt="" onerror="this.parentElement.innerHTML='<div class=tt-apt-img-placeholder>🏠</div>'" />
         <div class="tt-tap-hint">👆 Toque para ver</div>
       </div>`
    : `<div class="tt-apt-img-placeholder">🏠</div>`;

  marker.bindTooltip(`
    <div>
      ${imgHTML}
      <div class="tt-apt-body">
        <div class="tt-apt-name">${apt.name} · ${apt.bairro}</div>
        <div class="tt-apt-price">Total ${fmtBRL(total)}/mês</div>
      </div>
    </div>
  `, {
    direction: 'top',
    offset: [0, -20],
    className: 'tt-apt',
    interactive: true,
  });

  // Toque/clique no tooltip → abre painel (funciona em mobile e desktop)
  marker.on('tooltipopen', e => {
    const el = e.tooltip.getElement();
    if (!el) return;
    const handler = ev => {
      L.DomEvent.stopPropagation(ev);
      openPanel(apt);
    };
    L.DomEvent.off(el, 'click touchend', handler);   // evita duplicatas
    L.DomEvent.on(el,  'click touchend', handler);
  });

  // Primeiro clique → tooltip aparece (preview)
  // Clique no tooltip → openPanel (via handler no tooltipopen abaixo)
  // Não abre o painel direto no clique do pin
}

// ── Panel ─────────────────────────────────────────────────────────────────────

function openPanel(apt) {
  clearProxLayers();

  currentAptIdx = apts.indexOf(apt);
  updateHeaderNav();

  // Update selected pin state
  Object.values(markers).forEach(m =>
    m._icon?.querySelector('.apt-pin')?.classList.remove('selected')
  );
  markers[apt.id]?._icon?.querySelector('.apt-pin')?.classList.add('selected');

  document.getElementById('panel-placeholder').classList.add('hidden');
  const content = document.getElementById('panel-content');
  content.classList.remove('hidden');
  content.classList.remove('panel-animate-in');
  void content.offsetWidth;
  content.classList.add('panel-animate-in');
  content.innerHTML = buildPanelHTML(apt);

  initGallery();
  document.getElementById('btn-prox').addEventListener('click', () => loadProximities(apt));
  document.getElementById('panel-fav-btn')?.addEventListener('click', () => {
    toggleFav(apt.id);
    updateFavUI();
  });

  panMapToApt(apt);

  if (window.innerWidth <= 768) {
    panelOpen();
  }
}

function panMapToApt(apt) {
  const zoom    = Math.max(map.getZoom(), 15);
  const aptPx   = map.project([apt.lat, apt.lng], zoom);
  const mapSize = map.getSize();

  // Mobile: panel cobre ~68dvh → área visível do mapa = 32dvh do topo
  // Pin deve ficar no centro dessa faixa visível ≈ 15% do mapa
  const isMobile  = window.innerWidth <= 768;
  const targetY   = isMobile ? mapSize.y * 0.15 : mapSize.y * 0.5;
  const offsetY   = mapSize.y * 0.5 - targetY;

  const centerPx     = aptPx.add([0, offsetY]);
  const centerLatLng = map.unproject(centerPx, zoom);

  map.flyTo(centerLatLng, zoom, { animate: true, duration: 0.45 });
}

function initHeaderNav() {
  document.getElementById('nav-prev').addEventListener('click', () => navigateApt(-1));
  document.getElementById('nav-next').addEventListener('click', () => navigateApt(+1));
}

function navigateApt(delta) {
  if (currentAptIdx < 0) return;
  const next = (currentAptIdx + delta + apts.length) % apts.length;
  openPanel(apts[next]);
}

function updateHeaderNav() {
  const nav = document.getElementById('apt-nav');
  const label = document.getElementById('nav-label');
  if (currentAptIdx < 0) { nav.classList.add('hidden'); return; }
  nav.classList.remove('hidden');
  label.textContent = `${apts[currentAptIdx].name}  (${currentAptIdx + 1}/${apts.length})`;
}

function buildPanelHTML(apt) {
  const total = calcTotal(apt);

  // ── gallery ──
  const photos = apt.photos ?? [];
  const galleryInner = photos.length
    ? `<div class="gallery-track">${photos.map((p, i) => `<img src="${p}" alt="Foto ${i + 1}" loading="lazy" onerror="this.style.visibility='hidden'" />`).join('')}</div>`
    : `<div class="gallery-no-photo">📷 Sem fotos</div>`;

  const dots = photos.length > 1
    ? photos.map((_, i) => `<button class="gal-dot${i === 0 ? ' active' : ''}" data-idx="${i}" aria-label="Foto ${i + 1}"></button>`).join('')
    : '';

  const galleryControls = photos.length > 1
    ? `<button class="gal-btn prev" aria-label="Anterior"></button>
       <button class="gal-btn next" aria-label="Próxima"></button>
       <div class="gal-dots">${dots}</div>
       <span class="gal-counter" id="gal-counter">1 / ${photos.length}</span>`
    : '';

  const galleryHint = photos.length
    ? `<div class="gal-hint">← Deslize · Toque para ampliar</div>`
    : '';

  // ── identity ──
  const priLabel = { high: 'Alta prioridade', mid: 'Média prioridade', low: 'Baixa prioridade' }[apt.priority] ?? apt.priority;
  const badges = [
    `<span class="badge badge-${apt.priority}">${priLabel}</span>`,
    apt.furnished ? `<span class="badge badge-furnished">Mobiliado</span>` : '',
    apt.score != null ? (() => {
      const cls = apt.score >= 8 ? 'green' : apt.score >= 6 ? 'yellow' : 'red';
      return `<span class="badge badge-score-${cls}">Nota ${apt.score}/10</span>`;
    })() : '',
  ].filter(Boolean).join('');

  // ── price ──
  const totalWithUtils = calcTotalWithUtils(apt);
  const priceParts = [
    apt.rent              && `Aluguel ${fmtBRL(apt.rent)}`,
    apt.condo             && `Cond. ${fmtBRL(apt.condo)}`,
    apt.utilities_estimate && `Est. luz/gás ${fmtBRL(apt.utilities_estimate)}`,
  ].filter(Boolean).join('  +  ');

  // ── chips ──
  const distUtfpr = haversine(apt.lat, apt.lng, UTFPR.lat, UTFPR.lng);
  const distChip = distUtfpr < 1
    ? `<span class="detail-chip chip-utfpr">🎓 ${Math.round(distUtfpr * 1000)} m da UTFPR</span>`
    : `<span class="detail-chip chip-utfpr">🎓 ${distUtfpr.toFixed(1)} km da UTFPR</span>`;

  const chips = [
    distChip,
    apt.rooms   && `<span class="detail-chip">${apt.rooms}</span>`,
    apt.parking && `<span class="detail-chip">${apt.parking} vaga(s)</span>`,
    apt.area    && `<span class="detail-area">${apt.area} m²</span>`,
  ].filter(Boolean).join('');

  // ── pros / cons — single column with colored icons ──
  const hasPros = apt.pros?.length;
  const hasCons = apt.cons?.length;
  let prosConsHTML = '';
  if (hasPros || hasCons) {
    const proItems = hasPros
      ? apt.pros.map(p => `<li class="pc-item pro-item"><span class="pc-icon">✓</span><span>${esc(p)}</span></li>`).join('')
      : '';
    const conItems = hasCons
      ? apt.cons.map(c => `<li class="pc-item con-item"><span class="pc-icon">✗</span><span>${esc(c)}</span></li>`).join('')
      : '';
    prosConsHTML = `
      <div class="panel-section">
        ${hasPros ? `<p class="pc-label">Prós</p><ul class="pc-list">${proItems}</ul>` : ''}
        ${hasCons ? `<p class="pc-label con-label${hasPros ? ' con-gap' : ''}">Contras</p><ul class="pc-list">${conItems}</ul>` : ''}
      </div>`;
  }

  const notesHTML = apt.notes
    ? `<div class="panel-section"><div class="notes">${esc(apt.notes)}</div></div>`
    : '';

  // ── visits / avaliações pessoais ──
  const visits = apt.visits ?? [];
  const visitsHTML = visits.length ? `
    <div class="panel-section">
      <p class="pc-label" style="margin-bottom:10px">Minhas visitas</p>
      ${visits.map(v => `
        <div class="visit-card">
          <div class="visit-header">
            <span class="visit-date">${v.date}</span>
            ${v.rating != null ? `<span class="visit-rating ${v.rating >= 8 ? 'r-green' : v.rating >= 6 ? 'r-yellow' : 'r-red'}">${v.rating}/10</span>` : ''}
          </div>
          ${v.comment ? `<p class="visit-comment">${esc(v.comment)}</p>` : ''}
        </div>
      `).join('')}
    </div>` : '';

  return `
    <div class="gallery" id="gallery">${galleryInner}${galleryControls}${galleryHint}</div>

    <div class="panel-section identity-section">
      <div class="identity-row">
        <div>
          <div class="apt-ref">Ref. ${apt.id}</div>
          <div class="apt-name">${esc(apt.name.replace(/^Ref\.\s*\w+\s*[—–]\s*/, ''))}</div>
          <div class="apt-meta">${esc(apt.bairro)} · ${esc(apt.address)}</div>
        </div>
        <button class="fav-btn panel-fav ${isFav(apt.id) ? 'active' : ''}" id="panel-fav-btn" data-id="${apt.id}" aria-label="Favoritar">${isFav(apt.id) ? '♥' : '♡'}</button>
      </div>
      ${badges ? `<div class="badges">${badges}</div>` : ''}
    </div>

    <div class="panel-section price-section">
      <div class="price-hero">${fmtBRL(total)}<span>/mês</span></div>
      ${apt.utilities_estimate ? `<div class="price-with-utils">≈ ${fmtBRL(totalWithUtils)}/mês com luz e gás estimados</div>` : ''}
      ${priceParts ? `<div class="price-parts">${priceParts}</div>` : ''}
      ${chips ? `<div class="details-grid">${chips}</div>` : ''}
    </div>

    ${apt.whatsapp ? (() => {
      const num = apt.whatsapp.replace(/\D/g, '');
      const cleanName = apt.name.replace(/^Ref\.\s*\w+\s*[—–]\s*/, '');
      const msg = encodeURIComponent(`Olá! Vi o anúncio do ${cleanName} (Ref. ${apt.id}) e gostaria de mais informações.`);
      return `<a class="btn-whatsapp" href="https://wa.me/55${num}?text=${msg}" target="_blank" rel="noopener">💬 Chamar no WhatsApp</a>`;
    })() : ''}

    <div class="panel-section prox-inline-section">
      <button id="btn-prox">📍 Ver distâncias e proximidades</button>
      <div id="prox-results" class="prox-results"></div>
    </div>

    ${prosConsHTML}
    ${notesHTML}
    ${visitsHTML}
  `;
}

// ── Mobile bottom sheet ───────────────────────────────────────────────────────

function initMobile() {
  if (window.innerWidth > 768) return;
  initPanelDrag();
}

function panelOpen() {
  const panel = document.getElementById('panel');
  panel.classList.add('panel-open');
  document.getElementById('map-hint')?.classList.add('hidden');
  legendEl?.classList.add('hidden');
  map.dragging.disable(); // painel cobre o mapa — evita pan acidental
}

function panelClose() {
  const panel = document.getElementById('panel');
  panel.classList.remove('panel-open');
  panel.scrollTop = 0;
  document.getElementById('map-hint')?.classList.remove('hidden');
  legendEl?.classList.remove('hidden');
  map.dragging.enable();

  // Deselect pin
  Object.values(markers).forEach(m =>
    m._icon?.querySelector('.apt-pin')?.classList.remove('selected')
  );
  currentAptIdx = -1;
  updateHeaderNav();
}

function initPanelDrag() {
  const handle   = document.getElementById('panel-drag-handle');
  const closeBtn = document.getElementById('panel-close-btn');
  const panel    = document.getElementById('panel');
  if (!handle || !panel) return;

  closeBtn?.addEventListener('click', e => {
    e.stopPropagation();
    panelClose();
  });

  let startY   = 0;
  let dragging = false;

  handle.addEventListener('touchstart', e => {
    startY   = e.touches[0].clientY;
    dragging = true;
    panel.style.transition = 'none';
  }, { passive: true });

  handle.addEventListener('touchmove', e => {
    if (!dragging) return;
    const dy = Math.max(0, e.touches[0].clientY - startY);
    panel.style.transform = `translateY(${dy}px)`;
  }, { passive: true });

  handle.addEventListener('touchend', e => {
    if (!dragging) return;
    dragging = false;
    panel.style.transition = '';
    panel.style.transform  = '';
    const dy = e.changedTouches[0].clientY - startY;
    if (dy > 90) panelClose();
    else panelOpen();
  });
}

// ── Gallery ───────────────────────────────────────────────────────────────────

function initGallery() {
  galIdx = 0;
  const gal   = document.getElementById('gallery');
  const track = gal?.querySelector('.gallery-track');

  if (track && gal) {
    const w = gal.clientWidth;
    [...track.querySelectorAll('img')].forEach(img => { img.style.width = w + 'px'; });
    updateTrack(false);
  }

  const prev = document.querySelector('#gallery .prev');
  const next = document.querySelector('#gallery .next');
  if (prev) prev.addEventListener('click', galPrev);
  if (next) next.addEventListener('click', galNext);

  document.querySelectorAll('.gal-dot').forEach((dot, i) => {
    dot.addEventListener('click', () => goToSlide(i));
  });

  let didSwipe = false;

  document.querySelectorAll('#gallery img').forEach((img, i) => {
    img.addEventListener('click', () => {
      if (didSwipe) { didSwipe = false; return; }
      openLightbox(i);
    });
  });

  // Live-pan carrossel (Instagram-style)
  let galTouchX  = 0;
  let galTouchY  = 0;
  let galDragDir = null; // 'h' | 'v' | null (indeciso)
  let galBaseX   = 0;

  if (gal) {
    gal.addEventListener('touchstart', e => {
      const t = e.touches[0];
      galTouchX  = t.clientX;
      galTouchY  = t.clientY;
      galDragDir = null;
      galBaseX   = -galIdx * gal.clientWidth;
      const tr = gal.querySelector('.gallery-track');
      if (tr) tr.style.transition = 'none'; // segue o dedo sem delay
    }, { passive: true });

    gal.addEventListener('touchmove', e => {
      const dx = e.touches[0].clientX - galTouchX;
      const dy = e.touches[0].clientY - galTouchY;

      // Decide a direção do arrasto apenas uma vez por gesto
      if (!galDragDir) {
        if (Math.hypot(dx, dy) < 6) return;
        galDragDir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
      }
      if (galDragDir !== 'h') return;

      e.preventDefault(); // impede scroll do painel durante arrasto horizontal

      const imgCount = gal.querySelectorAll('img').length;
      const minX = -(imgCount - 1) * gal.clientWidth;
      let target = galBaseX + dx;

      // Rubber-band nas bordas (resistência de 25%)
      if (target > 0)    target = dx * 0.25;
      if (target < minX) target = minX + (target - minX) * 0.25;

      const tr = gal.querySelector('.gallery-track');
      if (tr) tr.style.transform = `translateX(${target}px)`;
    }, { passive: false });

    gal.addEventListener('touchend', e => {
      const dx  = e.changedTouches[0].clientX - galTouchX;
      const tr  = gal.querySelector('.gallery-track');
      if (tr) tr.style.transition = ''; // religa a animação de snap

      if (galDragDir === 'h' && Math.abs(dx) > 45) {
        didSwipe = true;
        dx < 0 ? galNext() : galPrev();
      } else {
        updateTrack(); // snap de volta para o slide atual
      }
      galDragDir = null;
    }, { passive: true });
  }
}

function galPrev() {
  const imgs = [...document.querySelectorAll('#gallery img')];
  if (!imgs.length) return;
  galIdx = (galIdx - 1 + imgs.length) % imgs.length;
  updateTrack();
  setGalCounter(imgs.length);
  updateDots();
}

function galNext() {
  const imgs = [...document.querySelectorAll('#gallery img')];
  if (!imgs.length) return;
  galIdx = (galIdx + 1) % imgs.length;
  updateTrack();
  setGalCounter(imgs.length);
  updateDots();
}

function goToSlide(idx) {
  const imgs = [...document.querySelectorAll('#gallery img')];
  if (!imgs.length) return;
  galIdx = idx;
  updateTrack();
  setGalCounter(imgs.length);
  updateDots();
}

function updateTrack(animate = true) {
  const gal   = document.getElementById('gallery');
  const track = gal?.querySelector('.gallery-track');
  if (!track) return;
  if (!animate) track.style.transition = 'none';
  track.style.transform = `translateX(${-galIdx * gal.clientWidth}px)`;
  if (!animate) void track.offsetWidth; // flush, re-enable transition
  if (!animate) track.style.transition = '';
}

function setGalCounter(total) {
  const el = document.getElementById('gal-counter');
  if (el) el.textContent = `${galIdx + 1} / ${total}`;
}

function updateDots() {
  document.querySelectorAll('.gal-dot').forEach((d, i) => d.classList.toggle('active', i === galIdx));
}

// ── Lightbox ──────────────────────────────────────────────────────────────────

let lbIdx = 0;
let lbSrcs = [];

function openLightbox(idx) {
  const imgs = [...document.querySelectorAll('#gallery img')];
  lbSrcs = imgs.map(img => img.src);
  lbIdx = idx;
  renderLightbox();
  document.getElementById('lightbox').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.add('hidden');
  document.body.style.overflow = '';
}

function renderLightbox() {
  document.getElementById('lightbox-img').src = lbSrcs[lbIdx];
  document.getElementById('lightbox-counter').textContent =
    lbSrcs.length > 1 ? `${lbIdx + 1} / ${lbSrcs.length}` : '';
}

function initLightboxListeners() {
  document.getElementById('lightbox').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeLightbox();
  });
  document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  document.querySelector('.lightbox-prev').addEventListener('click', () => {
    lbIdx = (lbIdx - 1 + lbSrcs.length) % lbSrcs.length;
    renderLightbox();
  });
  document.querySelector('.lightbox-next').addEventListener('click', () => {
    lbIdx = (lbIdx + 1) % lbSrcs.length;
    renderLightbox();
  });
  document.addEventListener('keydown', e => {
    const lb = document.getElementById('lightbox');
    if (lb.classList.contains('hidden')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')  { lbIdx = (lbIdx - 1 + lbSrcs.length) % lbSrcs.length; renderLightbox(); }
    if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % lbSrcs.length; renderLightbox(); }
  });
}

// ── Proximity loader ──────────────────────────────────────────────────────────

function clearProxLayers() {
  proxLayers.forEach(l => map.removeLayer(l));
  proxLayers = [];
  proxPoiMarkers = {};
}

async function loadProximities(apt) {
  const btn     = document.getElementById('btn-prox');
  const results = document.getElementById('prox-results');

  btn.disabled    = true;
  btn.textContent = 'Carregando…';
  btn.classList.remove('btn-secondary');
  results.innerHTML = `<p class="prox-loading">⏳ Calculando rotas…</p>`;

  clearProxLayers();

  // Mercados: dados estáticos — sem API, instantâneo
  const supermarkets = SUPERMARKETS
    .map(s => ({ ...s, dist: haversine(apt.lat, apt.lng, s.lat, s.lng) }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 3);

  // Rotas + farmácias via API (independentes, falha isolada)
  const [walkRes, driveRes, pharmRes] = await Promise.allSettled([
    fetchRoute(apt.lat, apt.lng, UTFPR.lat, UTFPR.lng, 'foot'),
    fetchRoute(apt.lat, apt.lng, UTFPR.lat, UTFPR.lng, 'driving'),
    fetchPOI(apt.lat, apt.lng, [['amenity', 'pharmacy']], 2500),
  ]);

  const walkData  = walkRes.status  === 'fulfilled' ? walkRes.value  : null;
  const driveData = driveRes.status === 'fulfilled' ? driveRes.value : null;
  const pharmData = pharmRes.status === 'fulfilled' ? pharmRes.value : null;

  if (!walkData && !driveData && !pharmData) {
    const msg = walkRes.reason?.message ?? 'sem conexão';
    results.innerHTML = `<p class="prox-error">Não foi possível conectar às APIs de rota.<br><small>${msg}</small></p>`;
    // Still show markets even without routes
    results.innerHTML += buildProxHTML(null, null, [], supermarkets);
    supermarkets.forEach(s => addPOIMarker(s, '#e65100', '#ff9800', '🛒'));
    btn.disabled = false;
    btn.innerHTML = '🔄 Tentar novamente';
    return;
  }

  // Draw walking route polyline
  const walkRoute = walkData?.routes?.[0];
  if (walkRoute?.geometry) {
    const coords = walkRoute.geometry.coordinates.map(c => [c[1], c[0]]);
    proxLayers.push(
      L.polyline(coords, { color: '#1d4ed8', weight: 7, opacity: 0.92 }).addTo(map)
    );
  }

  // Farmácias: Overpass se disponível, static PHARMACIES como fallback
  let pharmacies = topPOIs(pharmData, apt.lat, apt.lng, 3);
  if (!pharmacies.length) {
    pharmacies = PHARMACIES
      .map(p => ({ ...p, dist: haversine(apt.lat, apt.lng, p.lat, p.lng) }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 3);
  }

  pharmacies.forEach((p, i) => addPOIMarker(p, '💊', 'pharm', `pharm-${i}`));
  supermarkets.forEach((s, i) => addPOIMarker(s, '🛒', 'mkt', `mkt-${i}`));

  results.innerHTML = buildProxHTML(walkData, driveData, pharmacies, supermarkets);
  attachPoiInteraction();

  btn.disabled = false;
  btn.innerHTML = '🔄 Recarregar proximidades';
  btn.classList.add('btn-secondary');
}

function addPOIMarker(poi, emoji, cssClass, poiId) {
  const icon = L.divIcon({
    className: '',
    html: `<div class="poi-pin poi-${cssClass}">${emoji}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
  const ratingStr = poi.rating ? ` · ★ ${poi.rating}` : '';
  const m = L.marker([poi.lat, poi.lng], { icon })
    .addTo(map)
    .bindTooltip(`<strong>${esc(poi.name)}</strong>${ratingStr}<br><small>${poi.address || ''}</small>`, {
      direction: 'top', offset: [0, -16],
    });
  m.on('click', () => highlightPoiRow(poiId));
  proxPoiMarkers[poiId] = m;
  proxLayers.push(m);
}

function buildProxHTML(walkData, driveData, pharmacies, supermarkets) {
  const walk  = walkData?.routes?.[0];
  const drive = driveData?.routes?.[0];

  // Walking time: always use distance / 80 m/min (4.8 km/h) — OSRM foot can return driving speed
  const walkMins  = walk  ? Math.ceil(walk.distance / 80)   : null;
  const driveMins = drive ? Math.round(drive.duration / 60) : null;

  const routeHTML = `
    <p class="prox-section-title">Rota até a UTFPR</p>
    <div class="route-card">
      ${walk  ? `<div class="route-row"><span class="route-label">🚶 A pé</span><span class="route-value">${fmtDist(walk.distance)} · ${walkMins} min</span></div>` : ''}
      ${drive ? `<div class="route-row"><span class="route-label">🚗 De carro</span><span class="route-value">${fmtDist(drive.distance)} · ${driveMins < 1 ? '1' : driveMins} min</span></div>` : ''}
    </div>
  `;

  const pharmHTML = `
    <p class="prox-section-title">Farmácias próximas</p>
    ${pharmacies.length
      ? pharmacies.map((p, i) => poiRow(p, '💊', `pharm-${i}`)).join('')
      : '<p class="prox-empty">Nenhuma farmácia encontrada no raio de busca.</p>'}
  `;

  const mktHTML = `
    <p class="prox-section-title">Mercados próximos</p>
    ${supermarkets.length
      ? supermarkets.map((p, i) => poiRow(p, '🛒', `mkt-${i}`)).join('')
      : '<p class="prox-empty">Nenhum mercado encontrado no raio de busca.</p>'}
  `;

  return routeHTML + pharmHTML + mktHTML;
}

function poiRow(poi, emoji, poiId) {
  const distStr = poi.dist < 1
    ? `${Math.round(poi.dist * 1000)} m`
    : `${poi.dist.toFixed(1)} km`;
  const noteBadge   = poi.note   ? `<span class="poi-note">${poi.note}</span>`  : '';
  const ratingBadge = poi.rating ? `<span class="poi-rating">★ ${poi.rating}</span>` : '';
  return `
    <div class="poi-item" data-poi-id="${poiId}">
      <span class="poi-name">${emoji} ${esc(poi.name)}${noteBadge}${ratingBadge}</span>
      <span class="poi-dist">${distStr}</span>
    </div>
  `;
}

function highlightPoiRow(poiId) {
  document.querySelectorAll('.poi-item').forEach(el => el.classList.remove('poi-highlighted'));
  const row = document.querySelector(`[data-poi-id="${poiId}"]`);
  if (row) {
    row.classList.add('poi-highlighted');
    row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function attachPoiInteraction() {
  document.querySelectorAll('.poi-item[data-poi-id]').forEach(el => {
    el.style.cursor = 'pointer';
    el.addEventListener('click', () => {
      const id = el.dataset.poiId;
      const m  = proxPoiMarkers[id];
      if (m) {
        map.setView(m.getLatLng(), 17, { animate: true });
        setTimeout(() => m.openTooltip(), 400);
      }
      document.querySelectorAll('.poi-item').forEach(r => r.classList.remove('poi-highlighted'));
      el.classList.add('poi-highlighted');
    });
  });
}

// ── UTFPR nearby POIs (toggle control) ───────────────────────────────────────

function addUTFPRPoiControl() {
  const ctrl = L.control({ position: 'topleft' });
  ctrl.onAdd = () => {
    const btn = L.DomUtil.create('button', 'utfpr-poi-toggle');
    btn.innerHTML = '🏪 Pontos próximos';
    btn.title = 'Mostrar farmácias e mercados próximos à UTFPR';
    L.DomEvent.on(btn, 'click', L.DomEvent.stopPropagation);
    L.DomEvent.on(btn, 'click', () => toggleUTFPRPOIs(btn));
    return btn;
  };
  ctrl.addTo(map);
}

async function toggleUTFPRPOIs(btn) {
  if (utfprPoisVisible) {
    utfprPoiLayers.forEach(l => map.removeLayer(l));
    utfprPoisVisible = false;
    btn.classList.remove('active');
    return;
  }

  if (utfprPoisLoaded) {
    utfprPoiLayers.forEach(l => l.addTo(map));
    utfprPoisVisible = true;
    btn.classList.add('active');
    return;
  }

  btn.disabled = true;
  btn.textContent = '⏳ Carregando…';

  // Mercados: dados estáticos do Google Maps — sem depender de API
  SUPERMARKETS.forEach(s => {
    utfprPoiLayers.push(addStaticPOIMarker(s, '#e65100', '#ff9800', '🛒'));
  });

  // Farmácias: Overpass API com raio de 4 km
  const pharmRes = await Promise.allSettled([
    fetchPOI(UTFPR.lat, UTFPR.lng, [['amenity', 'pharmacy']], 4000),
  ]);

  if (pharmRes[0].status === 'fulfilled') {
    topPOIs(pharmRes[0].value, UTFPR.lat, UTFPR.lng, 40).forEach(p => {
      utfprPoiLayers.push(addStaticPOIMarker(p, '#7b1fa2', '#ba68c8', '💊'));
    });
  } else {
    console.warn('Farmácias via Overpass falhou:', pharmRes[0].reason);
  }

  utfprPoisLoaded  = true;
  utfprPoisVisible = true;
  btn.classList.add('active');

  btn.disabled = false;
  btn.innerHTML = '🏪 Pontos próximos';
}

function addStaticPOIMarker(poi, strokeColor, fillColor, emoji) {
  return L.circleMarker([poi.lat, poi.lng], {
    radius: 9, color: strokeColor, fillColor, fillOpacity: 0.9, weight: 2,
  }).addTo(map).bindTooltip(`${emoji} <strong>${poi.name}</strong>`, {
    direction: 'top',
    offset: [0, -10],
  });
}

// ── API helpers ───────────────────────────────────────────────────────────────

async function fetchWithTimeout(url, ms = 12000) {
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(tid);
  }
}

async function fetchRoute(lat1, lng1, lat2, lng2, profile) {
  const url = `https://router.project-osrm.org/route/v1/${profile}/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;
  return fetchWithTimeout(url, 10000);
}

async function fetchPOI(lat, lng, tags, radius) {
  const filters = tags
    .map(([k, v]) =>
      `node["${k}"="${v}"](around:${radius},${lat},${lng});` +
      `way["${k}"="${v}"](around:${radius},${lat},${lng});`
    ).join('');
  const query = `[out:json][timeout:25];(${filters});out center 60;`;
  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
  return fetchWithTimeout(url, 20000);
}

function topPOIs(data, aptLat, aptLng, n) {
  if (!data?.elements) return [];
  return data.elements
    .map(el => {
      const lat = el.lat  ?? el.center?.lat;
      const lng = el.lon  ?? el.center?.lon;
      if (lat == null || lng == null) return null;
      return {
        name: el.tags?.name ?? el.tags?.['name:pt'] ?? 'Sem nome',
        lat, lng,
        dist: haversine(aptLat, aptLng, lat, lng),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, n);
}

// ── Formatters & utils ────────────────────────────────────────────────────────

function calcTotal(apt) { return (apt.rent ?? 0) + (apt.condo ?? 0); }
function calcTotalWithUtils(apt) { return calcTotal(apt) + (apt.utilities_estimate ?? 0); }

function fmtBRL(v) {
  if (v == null) return '—';
  return 'R$ ' + v.toLocaleString('pt-BR');
}

function fmtDist(meters) {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(1)} km`
    : `${Math.round(meters)} m`;
}

function fmtTime(seconds) {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h}h ${r}min` : `${h}h`;
}

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2
          + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateAptCount() {
  const el = document.getElementById('apt-count');
  if (!el) return;
  const filtered = getFilteredApts();
  const n = filtered.length;
  el.textContent = n === apts.length
    ? `${n} apto${n !== 1 ? 's' : ''}`
    : `${n} / ${apts.length} aptos`;
}

// ── Filters ───────────────────────────────────────────────────────────────────

function getFilteredApts() {
  return apts.filter(apt => {
    if (filterState.price && calcTotal(apt) > filterState.price) return false;
    if (filterState.rooms && !apt.rooms?.toLowerCase().includes(filterState.rooms.toLowerCase())) return false;
    if (filterState.furnished !== null && apt.furnished !== filterState.furnished) return false;
    return true;
  });
}

function applyFilters() {
  const visible = new Set(getFilteredApts().map(a => a.id));
  apts.forEach(apt => {
    const m = markers[apt.id];
    if (!m) return;
    visible.has(apt.id) ? m.addTo(map) : m.remove();
  });
  updateAptCount();
  if (viewMode === 'list') renderList(getFilteredApts());
  if (viewMode === 'favs') renderList(apts.filter(a => isFav(a.id)));
  const hasFilter = filterState.price || filterState.rooms || filterState.furnished !== null;
  document.getElementById('filter-clear').classList.toggle('hidden', !hasFilter);
}

function initFilters() {
  const priceInput = document.getElementById('filter-price');
  priceInput?.addEventListener('input', () => {
    const v = parseFloat(priceInput.value);
    filterState.price = isNaN(v) || v <= 0 ? null : v;
    applyFilters();
  });

  document.querySelectorAll('.f-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.key;
      const val = chip.dataset.val;

      if (key === 'rooms') {
        const already = chip.classList.contains('active');
        document.querySelectorAll('.f-chip[data-key="rooms"]').forEach(c => c.classList.remove('active'));
        filterState.rooms = already ? null : val;
        if (!already) chip.classList.add('active');
      } else if (key === 'furnished') {
        const already = chip.classList.contains('active');
        chip.classList.toggle('active', !already);
        filterState.furnished = already ? null : true;
      }
      applyFilters();
    });
  });

  document.getElementById('filter-clear')?.addEventListener('click', () => {
    filterState = { price: null, rooms: null, furnished: null };
    document.getElementById('filter-price').value = '';
    document.querySelectorAll('.f-chip').forEach(c => c.classList.remove('active'));
    applyFilters();
  });
}

// ── View mode ─────────────────────────────────────────────────────────────────

function setViewMode(mode) {
  viewMode = mode;
  const mapEl  = document.getElementById('map');
  const listEl = document.getElementById('list-view');
  const hintEl = document.getElementById('map-hint');

  mapEl.classList.toggle('hidden', mode !== 'map');
  listEl.classList.toggle('hidden', mode === 'map');
  if (hintEl) hintEl.classList.toggle('hidden', mode !== 'map');

  if (mode !== 'map') {
    panelClose();
    renderList(mode === 'favs' ? apts.filter(a => isFav(a.id)) : getFilteredApts());
  }

  document.querySelectorAll('.view-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.mode === mode)
  );
}

function initViewToggle() {
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.mode));
  });
}

// ── List view ─────────────────────────────────────────────────────────────────

function buildCardHTML(apt) {
  const total     = calcTotal(apt);
  const dist      = haversine(apt.lat, apt.lng, UTFPR.lat, UTFPR.lng);
  const distTxt   = dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`;
  const cleanName = apt.name.replace(/^Ref\.\s*\w+\s*[—–]\s*/, '');
  const thumb     = apt.photos?.[0] ?? '';
  const favActive = isFav(apt.id);

  return `
    <div class="apt-card" data-id="${apt.id}">
      ${thumb
        ? `<img class="apt-card-img" src="${thumb}" alt="" loading="lazy" />`
        : `<div class="apt-card-img apt-card-no-img">🏠</div>`}
      <div class="apt-card-body">
        <div class="apt-card-ref">Ref. ${apt.id}</div>
        <div class="apt-card-name">${esc(cleanName)}</div>
        <div class="apt-card-price">${fmtBRL(total)}<span>/mês</span></div>
        <div class="apt-card-chips">
          <span>🎓 ${distTxt}</span>
          ${apt.rooms ? `<span>${esc(apt.rooms)}</span>` : ''}
          ${apt.area  ? `<span>${apt.area}m²</span>` : ''}
        </div>
      </div>
      <button class="fav-btn card-fav ${favActive ? 'active' : ''}" data-id="${apt.id}" aria-label="Favoritar">${favActive ? '♥' : '♡'}</button>
    </div>`;
}

function renderList(aptList) {
  const el = document.getElementById('list-view');
  if (!el) return;

  if (!aptList.length) {
    el.innerHTML = `<div class="list-empty">${viewMode === 'favs' ? '♡ Nenhum apê salvo ainda' : 'Nenhum apê com esses filtros'}</div>`;
    return;
  }

  el.innerHTML = aptList.map(buildCardHTML).join('');

  el.querySelectorAll('.apt-card').forEach(card => {
    card.addEventListener('click', () => {
      const apt = apts.find(a => a.id === card.dataset.id);
      if (!apt) return;
      setViewMode('map');
      openPanel(apt);
    });
  });

  el.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      toggleFav(btn.dataset.id);
    });
  });
}

// ── Favorites ─────────────────────────────────────────────────────────────────

function toggleFav(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  localStorage.setItem('meupae_favs', JSON.stringify([...favorites]));
  updateFavUI();
}

function isFav(id) { return favorites.has(id); }

function updateFavUI() {
  const count = favorites.size;
  const badge = document.getElementById('fav-count');
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('hidden', count === 0);
  }

  // Botão ♡ no painel
  const panelBtn = document.getElementById('panel-fav-btn');
  if (panelBtn) {
    const active = isFav(panelBtn.dataset.id);
    panelBtn.textContent = active ? '♥' : '♡';
    panelBtn.classList.toggle('active', active);
  }

  // Botões ♡ na lista
  document.querySelectorAll('.fav-btn').forEach(btn => {
    if (btn.id === 'panel-fav-btn') return;
    const active = isFav(btn.dataset.id);
    btn.textContent = active ? '♥' : '♡';
    btn.classList.toggle('active', active);
  });

  // Se está na view de favoritos, re-renderiza a lista
  if (viewMode === 'favs') renderList(apts.filter(a => isFav(a.id)));
}
