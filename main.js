document.documentElement.classList.add('js');
const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
const photos = Array.from(document.querySelectorAll('.case img'));
const viewer = document.querySelector('#viewer');
let selected = 0;
function showPhoto(index) {
  selected = (index + photos.length) % photos.length;
  const photo = photos[selected];
  const large = viewer.querySelector('img');
  large.src = photo.src;
  large.alt = photo.alt;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && large.animate) {
    large.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 250 });
  }
  document.querySelector('#count').textContent = (selected + 1) + ' / ' + photos.length;
}
photos.forEach((photo, index) => photo.parentElement.addEventListener('click', () => {
  showPhoto(index);
  viewer.showModal();
}));
document.querySelector('#close').onclick = () => viewer.close();
document.querySelector('#next').onclick = () => showPhoto(selected + 1);
document.querySelector('#prev').onclick = () => showPhoto(selected - 1);
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(selected - 1);
  if (event.key === 'ArrowRight') showPhoto(selected + 1);
});
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const heroPhoto = document.querySelector('.hero-photo');
const loader = document.querySelector('.loader');

function startIntro() {
  if (reducedMotion.matches) return;
  const start = performance.now();
  const output = loader.querySelector('output');
  let target = 20; // The document, stylesheet and deferred script are ready.
  let displayed = 0;
  let finished = false;
  let frameId;
  loader.hidden = false;
  const timeout = setTimeout(dismiss, 3000);

  function dismiss() {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    cancelAnimationFrame(frameId);
    loader.classList.add('leaving');
    heroPhoto.classList.add('photo-enter');
    setTimeout(() => { loader.hidden = true; }, 390);
  }

  function draw(now) {
    if (finished) return;
    displayed = Math.min(target, (now - start) / 8);
    output.value = Math.floor(displayed) + '%';
    loader.style.setProperty('--progress', displayed);
    if (displayed >= 100) {
      dismiss();
    } else {
      frameId = requestAnimationFrame(draw);
    }
  }

  function track(promise, weight) {
    Promise.resolve(promise).then(() => { target += weight; }, dismiss);
  }
  const hero = heroPhoto.querySelector('img');
  const ready = hero.decode ? hero.decode() : new Promise((resolve, reject) => {
    if (hero.complete) return hero.naturalWidth ? resolve() : reject();
    hero.addEventListener('load', resolve, { once: true });
    hero.addEventListener('error', reject, { once: true });
  });
  track(ready, 65);
  track(document.fonts?.ready, 15);
  frameId = requestAnimationFrame(draw);
}
startIntro();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('arriving');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('.duo article, .case, .portrait, blockquote, .booking-card').forEach(card => observer.observe(card));
}

document.querySelector('#booking').addEventListener('submit', event => {
  event.preventDefault();
  const nameInput = document.querySelector('#nome');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.value = '';
    nameInput.reportValidity();
    return;
  }
  const interest = document.querySelector('#interesse').value;
  const note = document.querySelector('#mensagem').value.trim();
  const message = ['Olá, Dra. Bruna! Meu nome é ' + name + ' e vim pelo site.', 'Meu interesse: ' + interest + '.', note].filter(Boolean).join('\n');
  const destination = new URL(event.currentTarget.action);
  destination.searchParams.set('text', message);
  window.location.assign(destination.href);
});
