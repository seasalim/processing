import { View, motion, two, setButton } from './canvas.js';
import { sketches, featured } from './catalog.js';
import { setupPlayer } from './player.js';

const select = id => document.getElementById(id);
const feature = document.querySelector('.feature');
const grid = select('grid');
const animate = select('animate');
const about = select('about');
const cards = new Map();
let preview;
let featureIndex = 0;
let paused = motion.matches;
let active = sketches;

function syncPreview() {
  const covered = !!document.querySelector('dialog[open]');
  preview.run(!covered && !paused);
  for (const card of cards.values()) {
    card.view.run(!covered && !motion.matches && card.hot);
  }
  setButton(animate, paused ? 'play' : 'pause', paused ? 'Play preview' : 'Pause preview');
}

function showFeature(index) {
  featureIndex = (index + featured.length) % featured.length;
  const sketch = featured[featureIndex];
  preview?.destroy();
  preview = new View(select('hero'), sketch.make, 'hero');
  select('headline').textContent = sketch.name;
  select('caption').textContent = sketch.caption;
  select('launch').href = '#' + sketch.id;
  select('compare-feature').href = '#' + sketch.id + '/compare';
  select('current').textContent = two(featureIndex + 1);
  select('total').textContent = two(featured.length);
  syncPreview();
}

animate.addEventListener('click', () => {
  paused = !paused;
  syncPreview();
});

motion.addEventListener('change', () => {
  paused = motion.matches;
  syncPreview();
});

feature.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse' && !paused && !event.target.closest('button,a')) {
    preview.track(event);
    preview.p.down = !!event.buttons;
  }
});

feature.addEventListener('pointerleave', () => {
  preview.p.active = preview.p.down = false;
});

select('back').addEventListener('click', () => showFeature(featureIndex - 1));
select('forward').addEventListener('click', () => showFeature(featureIndex + 1));

function addCard(sketch) {
  const link = document.createElement('a');
  link.className = 'card';
  link.href = '#' + sketch.id;
  link.innerHTML = `
    <div class="art"><canvas aria-hidden="true"></canvas></div>
    <div class="card-strip">
      <div><h3>${sketch.name}</h3><p>${sketch.detail}</p></div>
      <svg aria-hidden="true"><use href="#out"/></svg>
    </div>`;

  grid.append(link);
  const view = new View(link.querySelector('canvas'), sketch.make, 'card');
  const card = { sketch, view, hot: false };
  cards.set(link, card);

  function hover(value) {
    card.hot = value;
    card.view.run(value && !motion.matches && !document.querySelector('dialog[open]'));
  }

  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') hover(true);
  });
  link.addEventListener('pointerleave', () => hover(false));
  link.addEventListener('focus', () => hover(link.matches(':focus-visible')));
  link.addEventListener('blur', () => hover(false));
}

function filter(category) {
  active = sketches.filter(sketch => category === 'All' || sketch.category === category);
  select('count').textContent = active.length;
  select('results').textContent = active.length + ' sketches shown';

  for (const [link, card] of cards) {
    link.hidden = !active.includes(card.sketch);
    if (link.hidden) {
      card.hot = false;
      card.view.run(false);
    }
  }

  for (const button of select('filters').children) {
    button.setAttribute('aria-pressed', button.textContent === category);
  }
}

function showAbout() {
  about.showModal();
  syncPreview();
}

select('about-button').addEventListener('click', showAbout);
about.querySelector('.dismiss').addEventListener('click', () => about.close());
about.addEventListener('close', syncPreview);
about.addEventListener('click', event => {
  if (event.target === about) {
    const r = about.getBoundingClientRect();
    if (event.clientX < r.left || event.clientY < r.top || event.clientX > r.right || event.clientY > r.bottom) {
      about.close();
    }
  }
});

for (const category of ['All', 'Interactive', 'Motion', 'Math', 'Physics']) {
  const button = document.createElement('button');
  button.textContent = category;
  button.addEventListener('click', () => filter(category));
  select('filters').append(button);
}

sketches.forEach(addCard);
filter('All');
showFeature(0);
setupPlayer(() => active, syncPreview);
