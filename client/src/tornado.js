// A tornado sweeps across the screen, flings the whole layout around, then
// everything springs back into place. Purely visual: it only animates
// transforms (Web Animations API), so no React state or data is touched.

const DURATION = 4800; // ms for the tornado to cross the screen
const FUNNEL_WIDTH = 280;

// Everything that gets picked up, in pieces
const SCATTER = [
  '.logo-letter',
  '.user',
  '.theme-toggle',
  '.tornado-btn',
  '.create',
  '.toolbar',
  '.list-card',
  '.todo-item',
  '.list-footer > *',
  '.filters-mobile',
  '.hint',
  '.empty',
  '.empty-state',
  '.toast',
  '.error-banner',
  '.auth-card',
  '.blob',
  '.sparkle',
  '.bubble',
  '.mascot',
];

const DEBRIS_COLORS = ['#feca57', '#1dd1a1', '#c8d6e5', '#ff9f43', '#ff6b9d', '#fff'];

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

let running = false;

function buildTornado(height) {
  const el = document.createElement('div');
  el.className = 'tornado';
  el.setAttribute('aria-hidden', 'true');

  const funnel = document.createElement('div');
  funnel.className = 'funnel';

  // Rings: narrow at the ground, wide at the top, each wobbling out of sync
  const RINGS = 16;
  for (let i = 0; i < RINGS; i++) {
    const p = i / (RINGS - 1);
    const width = 26 + Math.pow(p, 1.6) * (FUNNEL_WIDTH - 26);
    const ring = document.createElement('span');
    ring.className = 'ring';
    ring.style.width = `${width}px`;
    ring.style.height = `${Math.max(10, width * 0.22)}px`;
    ring.style.bottom = `${p * (height - width * 0.22)}px`;
    ring.style.setProperty('--wob', `${6 + p * 26}px`);
    ring.style.animationDelay = `${-i * 0.09}s, ${-i * 0.05}s`;
    funnel.appendChild(ring);
  }

  // Debris whirling around the funnel at different heights
  for (let i = 0; i < 16; i++) {
    const p = rand(0.05, 0.9);
    const orbit = document.createElement('span');
    orbit.className = 'debris';
    orbit.style.bottom = `${p * height}px`;
    const bit = document.createElement('i');
    bit.style.setProperty('--r', `${20 + Math.pow(p, 1.4) * FUNNEL_WIDTH * 0.55}px`);
    bit.style.background = pick(DEBRIS_COLORS);
    bit.style.width = bit.style.height = `${rand(4, 9)}px`;
    bit.style.animationDuration = `${rand(0.6, 1.1)}s`;
    bit.style.animationDelay = `${-rand(0, 1)}s`;
    orbit.appendChild(bit);
    funnel.appendChild(orbit);
  }

  el.appendChild(funnel);
  return el;
}

// Fling one element: pulled in as the funnel reaches it, thrown around,
// left scattered for a moment, then springs back home.
function scatter(el, { W, H, endAt }) {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  const cx = r.left + r.width / 2;

  // When the funnel's center passes this element's center
  // (funnel left edge goes -300 -> W+40, so its center goes -160 -> W+180)
  const hitAt = ((cx + 300 - FUNNEL_WIDTH / 2) / (W + 340)) * DURATION;
  const delay = Math.max(0, hitAt - 250);
  const duration = Math.max(1500, endAt - delay);

  const big = r.width > W * 0.5; // big cards fly less far
  const reach = big ? 0.45 : 1;
  const spin = rand(-1, 1) * (big ? 35 : 540);

  const frames = [
    { transform: 'translate(0, 0) rotate(0deg) scale(1)', easing: 'ease-in' },
    {
      offset: 0.12,
      transform: `translate(${rand(-25, 25)}px, ${rand(-30, -10)}px) rotate(${spin * 0.08}deg) scale(1)`,
      easing: 'ease-out',
    },
    {
      offset: 0.38,
      transform: `translate(${rand(40, W * 0.35) * reach}px, ${rand(-H * 0.35, -60) * reach}px) rotate(${spin}deg) scale(${rand(0.6, 1.15)})`,
      easing: 'ease-in-out',
    },
    {
      offset: 0.72,
      transform: `translate(${rand(-W * 0.3, W * 0.3) * reach}px, ${rand(-H * 0.2, H * 0.25) * reach}px) rotate(${spin * rand(0.4, 1.4)}deg) scale(${rand(0.75, 1.1)})`,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // overshoot = springy landing
    },
    { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
  ];

  return el.animate(frames, { duration, delay, fill: 'none', composite: 'add' });
}

export function unleashTornado() {
  if (running) return Promise.resolve();
  running = true;

  const root = document.documentElement;
  const W = window.innerWidth;
  const H = window.innerHeight;

  // Less motion requested: just a brief rumble
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const a = document.querySelector('.page')?.animate(
      [{ opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }],
      { duration: 600 },
    );
    return (a ? a.finished : Promise.resolve()).finally(() => {
      running = false;
    });
  }

  root.classList.add('tornado-on');

  const height = Math.min(H * 0.85, 640);
  const tornado = buildTornado(height);
  tornado.style.height = `${height}px`;
  document.body.appendChild(tornado);

  const animations = [];

  // Funnel travels left -> right with a little drift
  animations.push(
    tornado.animate(
      [
        { transform: 'translateX(-300px)', opacity: 0 },
        { offset: 0.08, opacity: 1 },
        { offset: 0.5, transform: `translateX(${W / 2 - FUNNEL_WIDTH / 2}px) translateY(-8px)` },
        { offset: 0.9, opacity: 1 },
        { transform: `translateX(${W + 40}px)`, opacity: 0 },
      ],
      { duration: DURATION, easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)' },
    ),
  );

  // Stormy sky and a shaking screen while it passes
  const hero = document.querySelector('.hero');
  if (hero) {
    animations.push(
      hero.animate(
        [
          { filter: 'none' },
          { offset: 0.2, filter: 'brightness(0.55) saturate(0.5)' },
          { offset: 0.85, filter: 'brightness(0.55) saturate(0.5)' },
          { filter: 'none' },
        ],
        { duration: DURATION + 900 },
      ),
    );
  }
  const container = document.querySelector('.container');
  if (container) {
    const shake = Array.from({ length: 24 }, (_, i) =>
      i === 0 || i === 23
        ? { transform: 'translate(0, 0)' }
        : { transform: `translate(${rand(-5, 5)}px, ${rand(-4, 4)}px)` },
    );
    animations.push(container.animate(shake, { duration: DURATION, composite: 'add' }));
  }

  // Everything gets picked up as the funnel reaches it, and lands together at the end
  const endAt = DURATION + 1100;
  document.querySelectorAll(SCATTER.join(',')).forEach((el) => {
    const a = scatter(el, { W, H, endAt });
    if (a) animations.push(a);
  });

  return Promise.all(animations.map((a) => a.finished.catch(() => {}))).finally(() => {
    tornado.remove();
    root.classList.remove('tornado-on');
    running = false;
  });
}
