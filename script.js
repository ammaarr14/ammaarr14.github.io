const bar = document.querySelector('.topbar');
const toggle = document.querySelector('.menu-toggle');
const links = document.querySelectorAll('.navlinks a');

const setMenu = (open) => {
  bar.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
toggle.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
links.forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Navbar background and active link
const sections = document.querySelectorAll('main section');
const onScroll = () => {
  bar.classList.toggle('scrolled', scrollY > 50);
  let current = 'home';
  sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = 'contact';
  links.forEach((a) => a.classList.toggle('active', a.hash === '#' + current));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Fade-in on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
  });
}, { threshold: 0.05 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Twinkling dots across the page
const dots = document.querySelector('.dots');
for (let i = 0; i < 500; i++) {
  const dot = document.createElement('i');
  dot.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-duration:${2 + Math.random() * 3}s;animation-delay:${Math.random() * 2}s`;
  dots.appendChild(dot);
}

// Certificate viewer
const viewer = document.querySelector('.viewer');
document.querySelectorAll('.cert').forEach((card) => {
  card.addEventListener('click', () => {
    viewer.querySelector('h2').textContent = card.dataset.title;
    const img = viewer.querySelector('img');
    img.src = card.dataset.img;
    img.alt = card.dataset.title;
    viewer.showModal();
  });
});
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

// Journey drawn as a git graph: branches fork from main, then merge back
const graph = document.querySelector('.gitgraph');
const svg = graph.querySelector('svg');
const items = [...graph.querySelectorAll('.timeline > li')];
const MAIN = 10, BRANCH = 32;
const COLORS = ['#c084fc', '#60a5fa', '#f472b6'];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let drawn = still ? Infinity : 0, last = null, nodes = [];

const make = (tag, attrs, parent = svg) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return parent.appendChild(el);
};

const build = () => {
  svg.innerHTML = '';
  const ys = items.map((li) => li.offsetTop + 9);
  const clip = make('clipPath', { id: 'grow' }, make('defs', {}));
  make('rect', { x: -20, y: -20, width: 90, height: 0 }, clip);
  const lines = make('g', { 'clip-path': 'url(#grow)' });
  make('path', { d: `M${MAIN} ${ys[0]}V${ys[ys.length - 1]}`, stroke: '#34d399' }, lines);

  const colorOf = [];
  let branch = 0;
  for (let i = 1; i < items.length; i++) {
    if (!items[i].classList.contains('side')) continue;
    let end = i;
    while (items[end + 1]?.classList.contains('side')) end++;
    const from = ys[i - 1], to = ys[end + 1], a = ys[i], b = ys[end];
    const color = COLORS[branch++ % COLORS.length];
    make('path', {
      stroke: color,
      d: `M${MAIN} ${from}C${MAIN} ${(from + a) / 2} ${BRANCH} ${(from + a) / 2} ${BRANCH} ${a}` +
         `V${b}C${BRANCH} ${(b + to) / 2} ${MAIN} ${(b + to) / 2} ${MAIN} ${to}`
    }, lines);
    for (let k = i; k <= end; k++) colorOf[k] = color;
    i = end;
  }

  nodes = ys.map((y, i) => {
    let el;
    if (items[i].classList.contains('now')) {
      el = make('g', { class: 'star' });
      make('circle', { cx: MAIN, cy: y, r: 11 }, el);
      make('circle', { class: 'core', cx: MAIN, cy: y, r: 11 }, el);
      make('text', { x: MAIN, y: y + 14 }, el).textContent = '*';
    } else {
      el = make('circle', { cx: colorOf[i] ? BRANCH : MAIN, cy: y, r: 6, stroke: colorOf[i] || '#34d399' });
    }
    return { el, y };
  });
  paint();
};

const paint = () => {
  const reach = Math.min(drawn, graph.offsetHeight + 40);
  svg.querySelector('clipPath rect').setAttribute('height', Math.max(0, reach + 20));
  nodes.forEach(({ el, y }, i) => {
    const off = drawn < y - 1;
    el.classList.toggle('off', off);
    items[i].classList.toggle('off', off);
  });
};

// Draw at a steady pace, only as far as the reader has scrolled
const step = (time) => {
  const target = innerHeight * 0.88 - graph.getBoundingClientRect().top;
  if (last !== null && target > drawn) {
    drawn = Math.min(target, drawn + (time - last) * 0.32);
    paint();
  }
  last = time;
  if (drawn < graph.offsetHeight) requestAnimationFrame(step);
};

new ResizeObserver(build).observe(graph);
build();
if (!still) requestAnimationFrame(step);
