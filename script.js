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

// Twinkling dots in the hero
const dots = document.querySelector('.dots');
for (let i = 0; i < 50; i++) {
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
