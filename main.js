/* ============================================
   SheBalance — main.js
   restore • bloom
   ============================================ */

'use strict';

/* ── Constants ───────────────────────────── */
const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_SIZE = 500;
const CENTER = SVG_SIZE / 2;
const PETAL_DIST = 128;  // center→petal center
const PETAL_RX   = 50;
const PETAL_RY   = 88;

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const INGREDIENTS = [
  { id: 'flax',       name: 'Flaxseeds',         emoji: '🌾', color: '#C8A870', rgb: '200,168,112', effect: 'Estrogen balance — follicular phase support' },
  { id: 'pumpkin',    name: 'Pumpkin Seeds',      emoji: '🎃', color: '#7A9E5A', rgb: '122,158,90',  effect: 'Zinc & testosterone regulation' },
  { id: 'sesame',     name: 'Sesame Seeds',       emoji: '✨', color: '#D4A04A', rgb: '212,160,74',  effect: 'Lignans for luteal phase harmony' },
  { id: 'sunflower',  name: 'Sunflower Seeds',    emoji: '🌻', color: '#E8C530', rgb: '232,197,48',  effect: 'Vitamin E — progesterone support' },
  { id: 'spearmint',  name: 'Spearmint',          emoji: '🌿', color: '#5DAF7A', rgb: '93,175,122',  effect: 'Reduces free testosterone naturally' },
  { id: 'olive',      name: 'Olive Leaf Extract', emoji: '🫒', color: '#6B8F4A', rgb: '107,143,74',  effect: 'Oleuropein — insulin sensitivity boost' },
  { id: 'resveratrol',name: 'Resveratrol Blend',  emoji: '🍇', color: '#9B7CC4', rgb: '155,124,196', effect: 'Antioxidant & metabolic harmony' },
  { id: 'inositol',   name: 'Inositol Mix',       emoji: '🌸', color: '#E08AB0', rgb: '224,138,176', effect: 'Hormonal-insulin bridge molecule' },
  { id: 'turmeric',   name: 'Turmeric',           emoji: '🟡', color: '#E8A030', rgb: '232,160,48',  effect: 'Anti-inflammatory — cycle calm' },
  { id: 'cinnamon',   name: 'Cinnamon',           emoji: '🍂', color: '#C4614A', rgb: '196,97,74',   effect: 'Blood sugar & cycle regulation' },
  { id: 'blackseed',  name: 'Black Seed',         emoji: '🖤', color: '#5A5A7A', rgb: '90,90,122',   effect: 'Immune support & hormonal reset' },
  { id: 'chamomile',  name: 'Chamomile',          emoji: '🌼', color: '#D4C050', rgb: '212,192,80',  effect: 'Cortisol calm — stress relief' },
];

/* ── State ───────────────────────────────── */
const state = {
  selectedPetal: null,       // 0–6 index of active petal
  petalIngredients: {},      // { petalIndex: ingredient }
};

/* ── Utility ─────────────────────────────── */
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

function petalCenter(i) {
  const angleDeg = i * (360 / 7) - 90; // 0 = top (12 o'clock)
  const rad = angleDeg * Math.PI / 180;
  return {
    x: CENTER + PETAL_DIST * Math.cos(rad),
    y: CENTER + PETAL_DIST * Math.sin(rad),
    rot: i * (360 / 7),  // SVG rotation
  };
}

function petalPath(cx, cy, rot) {
  // Petal shape: pointed at top (toward center ring), rounded at outer tip
  // Path defined at origin, pointing up, then translated + rotated
  const rx = PETAL_RX, ry = PETAL_RY;
  const d = `M 0 ${ry} C ${-rx} ${ry * 0.3}, ${-rx * 0.7} ${-ry}, 0 ${-ry} C ${rx * 0.7} ${-ry}, ${rx} ${ry * 0.3}, 0 ${ry} Z`;
  return { d, transform: `translate(${cx}, ${cy}) rotate(${rot}, 0, 0)` };
}

/* ── Build Flower SVG ────────────────────── */
function buildFlower() {
  const container = document.getElementById('flower-svg-container');
  if (!container) return;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${SVG_SIZE} ${SVG_SIZE}`,
    xmlns: SVG_NS,
    id: 'flower-svg',
  });

  // Defs — glow filter
  const defs = svgEl('defs');
  const filter = svgEl('filter', { id: 'petal-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' });
  const blur = svgEl('feGaussianBlur', { stdDeviation: '4', result: 'blur' });
  const merge = svgEl('feMerge');
  const m1 = svgEl('feMergeNode', { in: 'blur' });
  const m2 = svgEl('feMergeNode', { in: 'SourceGraphic' });
  merge.appendChild(m1); merge.appendChild(m2);
  filter.appendChild(blur); filter.appendChild(merge);
  defs.appendChild(filter);
  svg.appendChild(defs);

  // Shadow layer (subtle ellipse under whole flower)
  const shadow = svgEl('ellipse', {
    cx: CENTER, cy: CENTER + 10,
    rx: 200, ry: 40,
    fill: 'rgba(212,120,142,0.08)',
  });
  svg.appendChild(shadow);

  // Petal groups
  DAYS.forEach((day, i) => {
    const { x, y, rot } = petalCenter(i);
    const { d, transform } = petalPath(x, y, rot);

    const g = svgEl('g', { class: 'petal-group', 'data-petal': i });

    // Petal shape
    const path = svgEl('path', {
      d, transform,
      class: 'petal-shape',
      fill: '#FAE8EE',
      stroke: '#E8B4C0',
      'stroke-width': '1.5',
      id: `petal-${i}`,
    });

    // Ingredient name text (hidden initially)
    const ingredText = svgEl('text', {
      x, y: y - 10,
      class: 'petal-text',
      id: `petal-text-${i}`,
      opacity: '0',
    });
    ingredText.textContent = '';

    // Day label
    const dayLabelY = y + 18;
    const dayText = svgEl('text', {
      x, y: dayLabelY,
      class: 'petal-day',
      id: `petal-day-${i}`,
    });
    dayText.textContent = day;

    g.appendChild(path);
    g.appendChild(ingredText);
    g.appendChild(dayText);

    g.addEventListener('click', () => onPetalClick(i));
    svg.appendChild(g);
  });

  // Center outer ring
  const ringOuter = svgEl('circle', {
    cx: CENTER, cy: CENTER,
    r: 72,
    class: 'center-ring-outer',
    fill: '#F4CCDA',
  });

  // Dashed ring path for text
  const ringTextPath = svgEl('path', {
    id: 'ring-text-path',
    d: `M ${CENTER - 60},${CENTER} A 60,60 0 1,1 ${CENTER + 60},${CENTER} A 60,60 0 1,1 ${CENTER - 60},${CENTER}`,
    fill: 'none',
  });
  defs.appendChild(ringTextPath);

  // Ring text (circular)
  const ringText = svgEl('text', {
    class: 'center-text-sub',
    fill: '#C4839A',
    'font-size': '7',
    'letter-spacing': '2.5',
  });
  const ringTextSpan = svgEl('textPath', {
    href: '#ring-text-path',
    startOffset: '0%',
  });
  ringTextSpan.textContent = 'SHEBALANCE BIOCYCLE • NATURAL WELLNESS •  SHEBALANCE BIOCYCLE • NATURAL WELLNESS •';
  ringText.appendChild(ringTextSpan);

  const ringInner = svgEl('circle', {
    cx: CENTER, cy: CENTER,
    r: 58,
    class: 'center-ring-inner',
    fill: 'white',
  });

  const brandText = svgEl('text', {
    x: CENTER, y: CENTER - 6,
    class: 'center-text-brand',
    fill: '#D4788E',
    'font-size': '13',
  });
  brandText.textContent = 'SheBalance';

  const subText = svgEl('text', {
    x: CENTER, y: CENTER + 10,
    class: 'center-text-sub',
    fill: '#A88A92',
    'font-size': '7',
    'letter-spacing': '1.5',
  });
  subText.textContent = 'restore • bloom';

  svg.appendChild(ringOuter);
  svg.appendChild(ringText);
  svg.appendChild(ringInner);
  svg.appendChild(brandText);
  svg.appendChild(subText);

  container.appendChild(svg);
  updatePetalLegend();
}

/* ── Petal Click Handler ─────────────────── */
function onPetalClick(i) {
  state.selectedPetal = i;

  // Update petal visual states
  DAYS.forEach((_, j) => {
    const g = document.querySelector(`[data-petal="${j}"]`);
    const path = document.getElementById(`petal-${j}`);
    if (!path) return;

    if (j === i) {
      // Active petal — show selected state
      if (!state.petalIngredients[j]) {
        path.setAttribute('stroke', '#C4697C');
        path.setAttribute('stroke-width', '2.5');
        path.style.filter = 'url(#petal-glow)';
      }
    } else {
      // Non-active petal — reset stroke if not filled
      if (!state.petalIngredients[j]) {
        path.setAttribute('stroke', '#E8B4C0');
        path.setAttribute('stroke-width', '1.5');
        path.style.filter = 'none';
      }
    }
  });

  updateIngredientPanel(i);
}

/* ── Ingredient Panel ────────────────────── */
function updateIngredientPanel(petalIndex) {
  const indicator = document.getElementById('petal-indicator');
  const dot = document.getElementById('petal-dot');
  const prompt = document.getElementById('ingredient-prompt');
  const grid = document.getElementById('ingredient-grid');

  if (indicator) {
    indicator.textContent = `${DAYS[petalIndex]} — Choose your seed`;
    const currentIngredient = state.petalIngredients[petalIndex];
    if (currentIngredient) {
      indicator.textContent = `${DAYS[petalIndex]} — ${currentIngredient.name}`;
      if (dot) dot.style.background = currentIngredient.color;
    } else {
      if (dot) dot.style.background = '';
    }
  }

  if (prompt) {
    prompt.textContent = 'What does your body need today?';
    prompt.classList.add('active');
  }

  if (!grid) return;

  // Build ingredient cards
  grid.innerHTML = '';
  INGREDIENTS.forEach(ing => {
    const card = document.createElement('div');
    card.className = 'ingredient-card';
    card.style.setProperty('--ingredient-color', ing.color);
    card.style.setProperty('--ingredient-rgb', ing.rgb);

    // Check if this ingredient is selected for this petal
    const current = state.petalIngredients[petalIndex];
    if (current && current.id === ing.id) card.classList.add('selected');

    card.innerHTML = `
      <div class="ingredient-card__emoji">${ing.emoji}</div>
      <div class="ingredient-card__name">${ing.name}</div>
      <div class="ingredient-card__effect">${ing.effect}</div>
    `;

    card.addEventListener('click', () => selectIngredient(petalIndex, ing));
    grid.appendChild(card);
  });
}

/* ── Select Ingredient ───────────────────── */
function selectIngredient(petalIndex, ingredient) {
  state.petalIngredients[petalIndex] = ingredient;
  fillPetal(petalIndex, ingredient);
  updateIngredientPanel(petalIndex); // refresh selection
  updatePetalLegend();

  showToast(`${ingredient.emoji} ${ingredient.name} added to ${DAYS[petalIndex]}`);
}

/* ── Fill Petal ──────────────────────────── */
function fillPetal(petalIndex, ingredient) {
  const path = document.getElementById(`petal-${petalIndex}`);
  const textEl = document.getElementById(`petal-text-${petalIndex}`);
  const dayEl = document.getElementById(`petal-day-${petalIndex}`);

  if (!path) return;

  // Animate fill
  path.style.transition = 'fill 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
  path.setAttribute('fill', ingredient.color);
  path.setAttribute('stroke', ingredient.color);
  path.setAttribute('stroke-width', '1.5');
  path.style.filter = 'url(#petal-glow)';
  path.classList.add('filled');

  // Show ingredient name
  if (textEl) {
    textEl.textContent = ingredient.emoji;
    textEl.setAttribute('opacity', '1');
    textEl.setAttribute('font-size', '18');
    textEl.classList.add('filled');
  }

  if (dayEl) {
    dayEl.classList.add('filled');
  }

  // Bloom micro-animation
  path.style.transform = 'scale(1.05)';
  setTimeout(() => { path.style.transform = 'scale(1)'; }, 300);
}

/* ── Petal Legend (sidebar summary) ─────── */
function updatePetalLegend() {
  const legend = document.getElementById('petal-legend');
  if (!legend) return;

  legend.innerHTML = '';

  DAYS.forEach((day, i) => {
    const ingr = state.petalIngredients[i];
    const item = document.createElement('div');
    item.className = `petal-legend__item${ingr ? ' filled' : ''}`;
    item.innerHTML = `
      <div class="petal-legend__dot" style="${ingr ? `background:${ingr.color}` : ''}"></div>
      <span class="petal-legend__day">${day}</span>
      <span class="petal-legend__ingredient">${ingr ? `${ingr.emoji} ${ingr.name}` : '— empty —'}</span>
    `;
    item.addEventListener('click', () => onPetalClick(i));
    legend.appendChild(item);
  });
}

/* ── Reset Organizer ─────────────────────── */
function resetOrganizer() {
  Object.keys(state.petalIngredients).forEach(i => delete state.petalIngredients[i]);
  state.selectedPetal = null;

  DAYS.forEach((_, i) => {
    const path = document.getElementById(`petal-${i}`);
    const textEl = document.getElementById(`petal-text-${i}`);
    const dayEl = document.getElementById(`petal-day-${i}`);

    if (path) {
      path.setAttribute('fill', '#FAE8EE');
      path.setAttribute('stroke', '#E8B4C0');
      path.setAttribute('stroke-width', '1.5');
      path.style.filter = 'none';
      path.classList.remove('filled');
    }
    if (textEl) {
      textEl.textContent = '';
      textEl.setAttribute('opacity', '0');
      textEl.classList.remove('filled');
    }
    if (dayEl) dayEl.classList.remove('filled');
  });

  const prompt = document.getElementById('ingredient-prompt');
  if (prompt) {
    prompt.textContent = 'Select a petal to begin your cycle ritual.';
    prompt.classList.remove('active');
  }

  const indicator = document.getElementById('petal-indicator');
  if (indicator) indicator.textContent = 'Your Seed Protocol';

  const dot = document.getElementById('petal-dot');
  if (dot) dot.style.background = '';

  const grid = document.getElementById('ingredient-grid');
  if (grid) grid.innerHTML = '';

  updatePetalLegend();
  showToast('🌸 Organizer reset — start fresh');
}

/* ── Products Gallery ────────────────────── */
function buildProductGallery() {
  const products = [
    {
      img: IMAGES.starterBox,
      imgType: 'jpeg',
      name: 'SheBalance BioCycle Starter Box',
      desc: 'The ritual begins here. Your complete introduction to cycle-sync wellness — xx xx xx xx xx placeholder description for this beautiful starter kit.',
      badge: 'The Starter', badgeClass: 'badge--forest',
      tags: ['Monthly Ritual', 'Cycle-Synced', 'xx components'],
      wide: true,
    },
    {
      img: IMAGES.bloomTea,
      imgType: 'jpeg',
      name: 'The Bloom-Cycle Tea',
      desc: 'Moroccan olive leaf + spearmint — clinically studied for free testosterone reduction. xx xx placeholder.',
      badge: 'Bloom Phase', badgeClass: 'badge--sage',
      tags: ['Oleuropein', 'Spearmint', 'Phase-Synced'],
      wide: false,
    },
    {
      img: IMAGES.smartBites,
      imgType: 'jpeg',
      name: 'Smart-Cycle Bites',
      desc: 'Phase-formulated energy bites. Follicular & luteal formulas — xx xx xx placeholder description.',
      badge: 'Cycle-Sync', badgeClass: 'badge--rose',
      tags: ['Flax + Pumpkin', 'Sesame + Sunflower', 'PCOS Friendly'],
      wide: false,
    },
    {
      img: IMAGES.chocoOrange,
      imgType: 'png',
      name: 'Choco-Orange Fudgy Bites',
      desc: 'When your luteal phase craves comfort. Dark + citrus — xx xx placeholder description for these indulgent bites.',
      badge: 'Luteal Love', badgeClass: 'badge--rose',
      tags: ['Carob', 'Pumpkin Seeds', '100% Natural'],
      wide: false,
    },
    {
      img: IMAGES.cysterScrub,
      imgType: 'jpeg',
      name: 'Cyster-Glow Scrub',
      desc: 'Upcycled Moroccan olive pomace — 100% circular. xx xx placeholder description for this luxurious body scrub.',
      badge: 'Circular', badgeClass: 'badge--forest',
      tags: ['Olive Pomace', 'Citric Acid Wash', '0 Waste'],
      wide: false,
    },
  ];

  const grid = document.getElementById('products-grid');
  if (!grid) return;

  products.forEach(p => {
    const card = document.createElement('div');
    card.className = `product-card reveal${p.wide ? ' product-card--wide' : ''}`;

    card.innerHTML = `
      <div class="product-card__image">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <span class="product-card__badge ${p.badgeClass}">${p.badge}</span>
      </div>
      <div class="product-card__body">
        <div class="product-card__name">${p.name}</div>
        <div class="product-card__desc">${p.desc}</div>
        <div class="product-card__tags">
          ${p.tags.map(t => `<span class="product-tag">${t}</span>`).join('')}
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

/* ── Toast ───────────────────────────────── */
let toastTimer;
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ── Nav Scroll ──────────────────────────── */
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const handler = () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', handler, { passive: true });
}

/* ── Scroll Reveal ───────────────────────── */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    }),
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  els.forEach(el => observer.observe(el));
}

/* ── Ticker duplicate ────────────────────── */
function initTicker() {
  const track = document.querySelector('.ticker__track');
  if (!track) return;
  const clone = track.cloneNode(true);
  track.parentElement.appendChild(clone);
}

/* ── Waitlist Form ───────────────────────── */
function initWaitlistForm() {
  const form = document.getElementById('waitlist-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('.cta-input');
    if (!input || !input.value) return;
    const counter = document.getElementById('waitlist-counter');
    if (counter) counter.textContent = '46 women already waiting';
    input.value = '';
    showToast('🌸 Welcome, sister. You\'re on the list.');
  });
}

/* ── Nora Chat Typing Effect ─────────────── */
function initNoraChat() {
  const typing = document.getElementById('nora-typing');
  const chatBox = document.getElementById('nora-chat');
  if (!typing || !chatBox) return;

  const messages = [
    { from: 'nora', text: 'Today is day 18 of your cycle. Your luteal phase begins. I\'ve adjusted your seed protocol.' },
    { from: 'nora', text: 'Sesame + sunflower seeds today. Your Cyster-Glow scrub is ready for tonight.' },
  ];

  let idx = 0;
  function typeNext() {
    if (idx >= messages.length) { idx = 0; return; }
    typing.style.display = 'flex';
    setTimeout(() => {
      typing.style.display = 'none';
      const msg = messages[idx];
      const div = document.createElement('div');
      div.className = `chat-msg chat-msg--${msg.from}`;
      div.textContent = msg.text;
      chatBox.appendChild(div);
      chatBox.scrollTop = chatBox.scrollHeight;
      idx++;
      setTimeout(typeNext, 4000);
    }, 1800);
  }

  setTimeout(typeNext, 2500);
}

/* ── Init ────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  buildFlower();
  buildProductGallery();
  initScrollReveal();
  initTicker();
  initWaitlistForm();
  initNoraChat();

  // Reset button
  const resetBtn = document.getElementById('organizer-reset');
  if (resetBtn) resetBtn.addEventListener('click', resetOrganizer);

  // Start petal legend empty state
  updatePetalLegend();

  // Prompt init
  const prompt = document.getElementById('ingredient-prompt');
  if (prompt) prompt.textContent = 'Select a petal to begin your cycle ritual.';
});
