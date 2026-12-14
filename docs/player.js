import { motion, setButton } from './canvas.js';
import { byId, sketches } from './catalog.js';
import { Playback } from './playback.js';

const el = id => document.getElementById(id);
const dialog = el('player');
const theater = dialog.querySelector('.theater');
const modes = [...dialog.querySelectorAll('.switch button')];
const panels = {
  container: dialog.querySelector('.panes'),
  original: el('original'),
  stage: el('stage'),
  output(value) { el('console').querySelector('pre').textContent = value; }
};
const siteTitle = document.title;
const repo = 'https://github.com/seasalim/processing/blob/';
const revision = '89f2e1650df57c17fecf9a7405cc1bba7da00c1f';
const fixedLayout = new Set(['angrypigs', 'box2dtest', 'loupe']);
let selected;
let mode;
let player;
let sequence = 0;
let ready = false;

function link(id, path, label) {
  const node = el(id);
  node.href = repo + path;
  node.title = label;
  node.setAttribute('aria-label', label);
}

function sources(sketch) {
  const { id, source, name } = sketch;
  const file = id + '/' + id + '.pde';
  link('archive', revision + '/' + file, name + ' original 2015 source');
  link('old-pde', 'main/' + file, name + ' original for Processing 4');
  link('source', 'main/docs/sketches/' + source, name + ' reimagined JavaScript source');
  link('new-pde', 'main/reimagined/' + file, name + ' reimagined for Processing 4');

  for (const [edition, links] of [['original', 'old-links'], ['reimagined', 'new-links']]) {
    const parent = mode === edition ? dialog.querySelector('.player-bottom')
      : el(edition + '-pane').querySelector('figcaption');
    parent.append(el(links));
  }
}

function layout() {
  const { id, name, original, hint, both } = selected;
  const compare = mode === 'compare';
  const label = modes.find(b => b.dataset.mode === mode).textContent.trim();
  el('name').textContent = name;
  document.title = name + ' · ' + label + ' — ' + siteTitle;
  dialog.dataset.mode = mode;
  dialog.style.setProperty('--ratio', mode === 'reimagined' && !fixedLayout.has(id) ? 16 / 9 : selected.ratio);
  for (const button of modes) button.setAttribute('aria-pressed', mode === button.dataset.mode);
  el('reimagined-pane').hidden = mode === 'original';
  el('original-pane').hidden = mode === 'reimagined';
  el('console').hidden = id !== 'mergesort';
  el('instructions').textContent = compare ? both : mode === 'original' ? original : hint;
  el('audio').hidden = id !== 'angrypigs' || !window.AudioContext;
  el('toggle').hidden = id === 'mergesort' && mode === 'original';
  setButton(el('reset'), 'restart', compare ? 'Restart both sketches' : 'Restart sketch');
  setButton(el('audio'), 'muted', compare ? 'Enable original sound' : 'Enable sound');

  for (const [canvas, edition] of [[panels.original, 'Original'], [panels.stage, 'Reimagined']]) {
    canvas.dataset.id = id;
    canvas.setAttribute('aria-label', name + ', ' + edition + '. Arrow keys move. Enter presses.');
  }
  sources(selected);
}

function pause(value) {
  player.pause(value);
  const action = value ? 'Play' : 'Pause';
  setButton(el('toggle'), value ? 'play' : 'pause', action + (mode === 'compare' ? ' both sketches' : ' sketch'));
}

function loading(busy, message = '') {
  ready = !busy && !message;
  el('loading').hidden = ready;
  el('loading').textContent = message || 'Loading sketch…';
  panels.container.setAttribute('aria-busy', busy);
  for (const id of ['toggle', 'audio']) el(id).disabled = !ready;
  el('reset').disabled = busy;
}

function fullscreenState() {
  const active = !!document.fullscreenElement || theater.classList.contains('expanded');
  setButton(el('expand-view'), active ? 'shrink' : 'expand',
    active ? 'Exit full screen' : 'Enter full screen');
}

function exitExpanded() {
  if (document.fullscreenElement) document.exitFullscreen();
  theater.classList.remove('expanded');
  fullscreenState();
}

async function expand() {
  if (document.fullscreenElement || theater.classList.contains('expanded')) {
    exitExpanded();
    return;
  }

  try {
    await theater.requestFullscreen();
  } catch {
    // Some mobile and embedded browsers only allow an in-page full screen.
    theater.classList.add('expanded');
  }
  fullscreenState();
}

function path(id, version) {
  return '#' + id + (version === 'reimagined' ? '' : '/' + version);
}

export function setupPlayer(getList, onChange) {
  async function route(restart = false) {
    const [id, version] = location.hash.slice(1).split('/');
    const target = modes.some(b => b.dataset.mode === version) ? version : 'reimagined';
    // Old bookmarks point to a second copy of Rain in the 2015 archive.
    const sketch = byId.get(id === 'harmonic' ? 'rain' : id);
    if (sketch && id !== sketch.id) history.replaceState(history.state, '', path(sketch.id, target));
    if (!restart && sketch === selected && target === mode && dialog.open) return;

    const current = ++sequence;
    ready = false;
    const changed = selected !== sketch;
    if (changed || restart) {
      const paused = player?.paused;
      player?.destroy();
      player = sketch ? new Playback(sketch, panels) : null;
      if (player && restart) player.paused = paused;
    }
    selected = sketch;
    mode = target;

    if (!selected) {
      exitExpanded();
      dialog.close();
      document.title = siteTitle;
      onChange();
      return;
    }

    loading(true);
    layout();
    if (!dialog.open) dialog.showModal();
    onChange();
    fullscreenState();

    try {
      const module = await player.prepare(mode);
      if (current !== sequence) return;
      player.show(mode, module);
      pause(player.paused);
      loading(false);
      const focus = mode === 'original' ? panels.original : panels.stage;
      focus.focus({ preventScroll: true });
    } catch (error) {
      if (current !== sequence) return;
      console.error(error);
      loading(false, 'Couldn’t load this version. Press restart to retry or use the source links below.');
    }
  }

  function open(sketch, version = 'reimagined') {
    history.pushState({ fromGallery: true }, '', path(sketch.id, version));
    route();
  }

  function dismiss() {
    if (history.state?.fromGallery) {
      history.back();
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      route();
    }
  }

  function change(direction) {
    const list = getList().includes(selected) ? getList() : sketches;
    const index = (list.indexOf(selected) + direction + list.length) % list.length;
    history.replaceState(history.state, '', path(list[index].id, mode));
    route();
  }

  document.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const href = event.target.closest('a')?.getAttribute('href');
    if (!href?.startsWith('#')) return;
    const [id, version] = href.slice(1).split('/');
    if (!byId.has(id)) return;
    event.preventDefault();
    open(byId.get(id), version);
  });

  window.addEventListener('popstate', () => route());
  window.addEventListener('hashchange', () => route());
  dialog.querySelector('.dismiss').addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (theater.classList.contains('expanded')) exitExpanded();
    else dismiss();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientY < top || event.clientX > right || event.clientY > bottom) dismiss();
  });

  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.matches('canvas') && ready) {
      const action = event.key === ' ' || event.key === 'Enter';
      const resetBox = player.original && selected.id === 'box2dtest' &&
        !['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key);
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        player.arrow(event);
      }
      if ((action || resetBox) && !event.repeat) {
        event.preventDefault();
        if (player.paused) pause(false);
        if (action) player.press(event.key);
        else player.original.resetBlock();
      }
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  for (const canvas of [panels.original, panels.stage]) {
    const release = () => { if (ready) player.release(); };
    canvas.addEventListener('keyup', event => {
      if (event.key === ' ' || event.key === 'Enter' || selected?.id === 'box2dtest') release();
    });
    canvas.addEventListener('blur', release);
    canvas.addEventListener('pointerdown', event => {
      if (!ready || !event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      canvas.focus({ preventScroll: true });
      player.move(event);
      if (player.paused) pause(false);
      player.press(event.pointerType);
    });
    canvas.addEventListener('pointermove', event => {
      if (ready && event.isPrimary) player.move(event);
    });
    canvas.addEventListener('lostpointercapture', release);
    canvas.addEventListener('pointerleave', event => {
      if (ready && event.pointerType === 'mouse') player.p.active = false;
    });
  }

  el('prev').addEventListener('click', () => change(-1));
  el('next').addEventListener('click', () => change(1));
  el('surprise').addEventListener('click', () => open(sketches[Math.floor(Math.random() * sketches.length)]));
  for (const button of modes) {
    button.addEventListener('click', () => {
      history.replaceState(history.state, '', path(selected.id, button.dataset.mode));
      route();
    });
  }
  el('toggle').addEventListener('click', () => pause(!player.paused));
  el('reset').addEventListener('click', () => route(true));
  el('audio').addEventListener('click', () => {
    const on = player.toggleSound();
    const action = on ? 'Mute' : 'Enable';
    setButton(el('audio'), on ? 'sound' : 'muted', action + (mode === 'compare' ? ' original sound' : ' sound'));
  });
  el('expand-view').addEventListener('click', expand);
  document.addEventListener('fullscreenchange', fullscreenState);
  motion.addEventListener('change', () => {
    if (player && motion.matches) pause(true);
  });
  route();
}
