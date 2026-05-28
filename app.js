'use strict';

// ── State ─────────────────────────────────────────────────────────────────────

let map;
let galIdx = 0;
let proxLayers = [];        // markers + polylines added by "Carregar proximidades"
let utfprPoiLayers = [];    // permanent POI markers near UTFPR
let utfprPoisLoaded = false;
let utfprPoisVisible = false;

// ── Boot ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  updateAptCount();
  APARTMENTS.forEach(addAptMarker);
  addUTFPRMarker();
  addUTFPRPoiControl();
  initLightboxListeners();
});

// ── Map setup ─────────────────────────────────────────────────────────────────

function initMap() {
  map = L.map('map', { zoomControl: true }).setView([UTFPR.lat, UTFPR.lng], 14);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);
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

function addAptMarker(apt) {
  const icon = L.divIcon({
    className: '',
    html: `<div class="apt-pin ${apt.priority}">${apt.id}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  const marker = L.marker([apt.lat, apt.lng], { icon }).addTo(map);

  // hover tooltip
  const total = calcTotal(apt);
  const imgHTML = apt.photos && apt.photos.length
    ? `<img class="tt-apt-img" src="${apt.photos[0]}" alt="" onerror="this.outerHTML='<div class=tt-apt-img-placeholder>🏠</div>'" />`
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
  });

  marker.on('click', () => openPanel(apt));
}

// ── Panel ─────────────────────────────────────────────────────────────────────

function openPanel(apt) {
  clearProxLayers();

  document.getElementById('panel-placeholder').classList.add('hidden');
  const content = document.getElementById('panel-content');
  content.classList.remove('hidden');
  content.innerHTML = buildPanelHTML(apt);

  initGallery();
  document.getElementById('btn-prox').addEventListener('click', () => loadProximities(apt));

  if (window.innerWidth <= 768) {
    document.getElementById('panel').scrollIntoView({ behavior: 'smooth' });
  }
}

function buildPanelHTML(apt) {
  const total = calcTotal(apt);

  // badges
  const priLabel = { high: 'Alta prioridade', mid: 'Média prioridade', low: 'Baixa prioridade' }[apt.priority] ?? apt.priority;
  const priBadge = `<span class="badge badge-${apt.priority}">${priLabel}</span>`;
  const furBadge = apt.furnished ? `<span class="badge badge-furnished">Mobiliado</span>` : '';
  const scoreBadge = apt.score != null ? (() => {
    const cls = apt.score >= 8 ? 'green' : apt.score >= 6 ? 'yellow' : 'red';
    return `<span class="badge badge-score-${cls}">Nota ${apt.score}/10</span>`;
  })() : '';

  // gallery
  const photos = apt.photos ?? [];
  const galleryInner = photos.length
    ? photos.map((p, i) => `<img src="${p}" alt="Foto ${i + 1}" class="${i === 0 ? 'active' : ''}" loading="lazy" onerror="this.style.display='none';document.getElementById('gal-placeholder').style.display='flex'" />`).join('')
      + `<div class="gallery-no-photo" id="gal-placeholder" style="display:none">📷 Foto não encontrada</div>`
    : `<div class="gallery-no-photo">📷 Sem fotos</div>`;

  const galleryControls = photos.length > 1
    ? `<button class="gal-btn prev" aria-label="Anterior">&#8249;</button>
       <button class="gal-btn next" aria-label="Próxima">&#8250;</button>
       <span class="gal-counter" id="gal-counter">1 / ${photos.length}</span>`
    : '';

  // price
  const priceRows = [
    { label: 'Aluguel', val: apt.rent },
    { label: 'Condomínio', val: apt.condo },
  ].filter(r => r.val).map(r =>
    `<div class="price-row"><span>${r.label}</span><span>${fmtBRL(r.val)}</span></div>`
  ).join('');

  // details chips
  const chips = [
    apt.rooms         && apt.rooms,
    apt.parking       && `${apt.parking} vaga(s)`,
    apt.area          && `${apt.area} m²`,
  ].filter(Boolean).map(t => `<span class="detail-chip">${t}</span>`).join('');

  // pros / cons
  let prosConsHTML = '';
  const hasPros = apt.pros && apt.pros.length;
  const hasCons = apt.cons && apt.cons.length;
  if (hasPros || hasCons) {
    const gridClass = (hasPros && hasCons) ? '' : 'single';
    const prosBlock = hasPros
      ? `<div class="pros-block"><h4>Prós</h4><ul>${apt.pros.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`
      : '';
    const consBlock = hasCons
      ? `<div class="cons-block"><h4>Contras</h4><ul>${apt.cons.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>`
      : '';
    prosConsHTML = `<div class="pros-cons-grid ${gridClass}">${prosBlock}${consBlock}</div>`;
  }

  const notesHTML = apt.notes
    ? `<div class="notes">${esc(apt.notes)}</div>`
    : '';

  return `
    <div class="gallery" id="gallery">${galleryInner}${galleryControls}</div>

    <div class="info">
      <div class="apt-name">${esc(apt.name)}</div>
      <div class="apt-bairro">${esc(apt.bairro)}</div>
      <div class="apt-address">${esc(apt.address)}</div>

      <div class="badges">${priBadge}${furBadge}${scoreBadge}</div>

      <div class="price-block">
        ${priceRows}
        <div class="price-total"><span>Total / mês</span><span>${fmtBRL(total)}</span></div>
      </div>

      ${chips ? `<div class="details-grid">${chips}</div>` : ''}
      ${prosConsHTML}
      ${notesHTML}
    </div>

    <div class="prox-section">
      <div class="divider"></div>
      <button id="btn-prox">📍 Carregar proximidades</button>
      <div id="prox-results" class="prox-results"></div>
    </div>
  `;
}

// ── Gallery ───────────────────────────────────────────────────────────────────

function initGallery() {
  galIdx = 0;
  const prev = document.querySelector('#gallery .prev');
  const next = document.querySelector('#gallery .next');
  if (prev) prev.addEventListener('click', galPrev);
  if (next) next.addEventListener('click', galNext);

  // click on active image opens lightbox
  document.querySelectorAll('#gallery img').forEach((img, i) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openLightbox(i));
  });
}

function galPrev() {
  const imgs = [...document.querySelectorAll('#gallery img')];
  if (!imgs.length) return;
  imgs[galIdx].classList.remove('active');
  galIdx = (galIdx - 1 + imgs.length) % imgs.length;
  imgs[galIdx].classList.add('active');
  setGalCounter(imgs.length);
}

function galNext() {
  const imgs = [...document.querySelectorAll('#gallery img')];
  if (!imgs.length) return;
  imgs[galIdx].classList.remove('active');
  galIdx = (galIdx + 1) % imgs.length;
  imgs[galIdx].classList.add('active');
  setGalCounter(imgs.length);
}

function setGalCounter(total) {
  const el = document.getElementById('gal-counter');
  if (el) el.textContent = `${galIdx + 1} / ${total}`;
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
}

async function loadProximities(apt) {
  const btn     = document.getElementById('btn-prox');
  const results = document.getElementById('prox-results');

  btn.disabled      = true;
  btn.textContent   = 'Carregando…';
  results.innerHTML = `<p class="prox-loading">⏳ Calculando rotas e buscando locais próximos…</p>`;

  clearProxLayers();

  try {
    const [walkData, driveData, pharmData, mktData] = await Promise.all([
      fetchRoute(apt.lat, apt.lng, UTFPR.lat, UTFPR.lng, 'foot'),
      fetchRoute(apt.lat, apt.lng, UTFPR.lat, UTFPR.lng, 'driving'),
      fetchPOI(apt.lat, apt.lng, [['amenity', 'pharmacy']], 2500),
      fetchPOI(apt.lat, apt.lng, [['shop', 'supermarket'], ['shop', 'convenience']], 3000),
    ]);

    // Draw walking route as dashed polyline
    const walkRoute = walkData?.routes?.[0];
    if (walkRoute?.geometry) {
      const coords = walkRoute.geometry.coordinates.map(c => [c[1], c[0]]);
      const line = L.polyline(coords, {
        color: '#1a73e8', weight: 5, opacity: 0.75, dashArray: '10, 6',
      }).addTo(map);
      proxLayers.push(line);
    }

    const pharmacies   = topPOIs(pharmData,  apt.lat, apt.lng, 3);
    const supermarkets = topPOIs(mktData,    apt.lat, apt.lng, 3);

    pharmacies.forEach(p => addPOIMarker(p, '#7b1fa2', '#ba68c8', '💊'));
    supermarkets.forEach(p => addPOIMarker(p, '#e65100', '#ff9800', '🛒'));

    results.innerHTML = buildProxHTML(walkData, driveData, pharmacies, supermarkets);

  } catch (err) {
    console.error(err);
    results.innerHTML = `<p class="prox-error">Erro ao carregar proximidades. Verifique sua conexão e tente novamente.</p>`;
  }

  btn.disabled    = false;
  btn.innerHTML   = '🔄 Recarregar proximidades';
}

function addPOIMarker(poi, strokeColor, fillColor, emoji) {
  const m = L.circleMarker([poi.lat, poi.lng], {
    radius: 8, color: strokeColor, fillColor, fillOpacity: 0.9, weight: 2,
  }).addTo(map).bindTooltip(`${emoji} ${poi.name}`);
  proxLayers.push(m);
}

function buildProxHTML(walkData, driveData, pharmacies, supermarkets) {
  const walk  = walkData?.routes?.[0];
  const drive = driveData?.routes?.[0];

  const routeHTML = `
    <p class="prox-section-title">Rota até a UTFPR</p>
    <div class="route-card">
      ${walk  ? `<div class="route-row"><span class="route-label">🚶 A pé</span><span class="route-value">${fmtDist(walk.distance)} · ${fmtTime(walk.duration)}</span></div>` : ''}
      ${drive ? `<div class="route-row"><span class="route-label">🚗 De carro</span><span class="route-value">${fmtDist(drive.distance)} · ${fmtTime(drive.duration)}</span></div>` : ''}
    </div>
  `;

  const pharmHTML = `
    <p class="prox-section-title">Farmácias próximas</p>
    ${pharmacies.length
      ? pharmacies.map(p => poiRow(p, '💊')).join('')
      : '<p class="prox-empty">Nenhuma farmácia encontrada no raio de busca.</p>'}
  `;

  const mktHTML = `
    <p class="prox-section-title">Mercados próximos</p>
    ${supermarkets.length
      ? supermarkets.map(p => poiRow(p, '🛒')).join('')
      : '<p class="prox-empty">Nenhum mercado encontrado no raio de busca.</p>'}
  `;

  return routeHTML + pharmHTML + mktHTML;
}

function poiRow(poi, emoji) {
  const distStr = poi.dist < 1
    ? `${Math.round(poi.dist * 1000)} m`
    : `${poi.dist.toFixed(1)} km`;
  return `
    <div class="poi-item">
      <span class="poi-name">${emoji} ${esc(poi.name)}</span>
      <span class="poi-dist">${distStr}</span>
    </div>
  `;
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

  try {
    const [pharmData, mktData] = await Promise.all([
      fetchPOI(UTFPR.lat, UTFPR.lng, [['amenity', 'pharmacy']], 2000),
      fetchPOI(UTFPR.lat, UTFPR.lng, [['shop', 'supermarket'], ['shop', 'convenience']], 2000),
    ]);

    const pharmacies   = topPOIs(pharmData,  UTFPR.lat, UTFPR.lng, 8);
    const supermarkets = topPOIs(mktData,    UTFPR.lat, UTFPR.lng, 8);

    pharmacies.forEach(p => {
      utfprPoiLayers.push(addStaticPOIMarker(p, '#7b1fa2', '#ba68c8', '💊'));
    });
    supermarkets.forEach(p => {
      utfprPoiLayers.push(addStaticPOIMarker(p, '#e65100', '#ff9800', '🛒'));
    });

    utfprPoisLoaded  = true;
    utfprPoisVisible = true;
    btn.classList.add('active');
  } catch (err) {
    console.error(err);
    btn.innerHTML = '⚠️ Erro — tentar novamente';
    btn.disabled = false;
    return;
  }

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

async function fetchRoute(lat1, lng1, lat2, lng2, profile) {
  const url = `https://router.project-osrm.org/route/v1/${profile}/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  return res.json();
}

async function fetchPOI(lat, lng, tags, radius) {
  const filters = tags
    .map(([k, v]) =>
      `node["${k}"="${v}"](around:${radius},${lat},${lng});` +
      `way["${k}"="${v}"](around:${radius},${lat},${lng});`
    ).join('');
  const query = `[out:json][timeout:20];(${filters});out center 25;`;
  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  return res.json();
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
  if (el) el.textContent = `${APARTMENTS.length} apto${APARTMENTS.length !== 1 ? 's' : ''}`;
}
