import { clamp, View, motion, setButton } from './canvas.js';
import { byId, sketches } from './catalog.js';

const el = id => document.getElementById(id);
const dialog = el('player');
const theater = dialog.querySelector('.theater');
const stage = el('stage');
const playerTitle = el('name');
const still = el('original');
const siteTitle = document.title;
const ratios = { angrypigs: 2, box2dtest: 4 / 3, loupe: 4 / 3 };
let selected;
let view;
let paused;
let showingFrame;
let openSequence = 0;

function pending(loading) {
  el('loading').hidden = !loading;
  for (const id of ['live', 'frame', 'reset', 'toggle', 'audio']) {
    el(id).disabled = loading;
  }
}

function playback(stop) {
  paused = stop;
  view?.run(!paused && !showingFrame);
  setButton(el('toggle'), paused ? 'play' : 'pause', paused ? 'Play sketch' : 'Pause sketch');
}

function showFrame(value) {
  showingFrame = value;
  el('frame').setAttribute('aria-pressed', value);
  el('live').setAttribute('aria-pressed', !value);
  el('reset').hidden = el('toggle').hidden = value;
  el('audio').hidden = value || selected.id !== 'angrypigs' || !window.AudioContext;
  stage.hidden = value;
  still.hidden = !value;

  if (value) {
    still.src = 'processing/' + selected.id + '.png';
    still.alt = selected.name + ' in Processing 4.5.8. ' + selected.original;
  }

  el('instructions').textContent = value ? selected.original : selected.hint;
  playback(paused);
}

function reset() {
  view?.destroy();
  view = new View(stage, selected.make, 'play');
  setButton(el('audio'), 'muted', 'Enable sound');
  playback(motion.matches);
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
    // iPhone Safari and embedded views may only allow an in-page full screen.
    theater.classList.add('expanded');
  }

  fullscreenState();
}

function press() {
  if (showingFrame || !view) return;
  if (paused) playback(false);
  view.p.down = true;
  view.scene.press?.(view.p);
  view.draw();
}

function release() {
  if (!view) return;
  view.p.down = false;
  if (paused) view.draw();
}

function moveWithKey(event) {
  const { p } = view;
  const step = event.shiftKey ? .1 : .025;
  p.active = true;
  p.x = clamp(p.x + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0));
  p.y = clamp(p.y + (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0));
  if (paused) view.draw();
}

export function setupPlayer(getList, onChange) {
  async function route() {
    const sketch = byId.get(location.hash.slice(1));
    if (sketch && selected === sketch && dialog.open) return;
    const current = ++openSequence;
    view?.destroy();
    view = null;
    selected = sketch;

    if (!sketch) {
      exitExpanded();
      dialog.close();
      document.title = siteTitle;
      onChange();
      return;
    }

    playerTitle.textContent = sketch.name;
    document.title = sketch.name + ' — ' + siteTitle;
    el('source').href = 'https://github.com/seasalim/processing/tree/main/' + sketch.id;
    stage.dataset.id = sketch.id;
    stage.setAttribute('aria-label', sketch.name + '. Arrow keys move. Space simulates a press.');
    dialog.style.setProperty('--ratio', ratios[sketch.id] ?? 16 / 9);
    if (!dialog.open) dialog.showModal();
    onChange();
    showFrame(false);
    fullscreenState();

    pending(!!sketch.load);
    if (sketch.load) {
      try {
        await sketch.load();
      } catch {
        if (current !== openSequence) return;
        pending(false);
        showFrame(true);
        el('live').disabled = true;
        el('instructions').textContent = 'The live sketch could not load. Refresh to retry or open the Processing source.';
        return;
      }
    }

    if (current !== openSequence) return;
    pending(false);
    reset();
    if (!showingFrame) stage.focus({ preventScroll: true });
  }

  function open(sketch) {
    history.pushState({ fromGallery: true }, '', '#' + sketch.id);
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
    history.replaceState(history.state, '', '#' + list[index].id);
    route();
  }

  document.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    const sketch = link && byId.get(link.hash.slice(1));
    if (!sketch) return;

    event.preventDefault();
    open(sketch);
  });

  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);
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
    const isArrow = event.key.startsWith('Arrow');
    if (event.target === stage && view) {
      if (isArrow) {
        event.preventDefault();
        moveWithKey(event);
      } else if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat) press();
      }
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  stage.addEventListener('keyup', event => {
    if (event.key === ' ' || event.key === 'Enter') release();
  });
  stage.addEventListener('blur', release);
  stage.addEventListener('pointerdown', event => {
    if (!view || !event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    stage.focus({ preventScroll: true });
    view.track(event);
    press();
  });
  stage.addEventListener('pointermove', event => {
    if (!event.isPrimary || !view) return;
    view.track(event);
    if (paused) view.draw();
  });
  stage.addEventListener('lostpointercapture', release);
  stage.addEventListener('pointerleave', event => {
    if (view && event.pointerType === 'mouse') view.p.active = false;
  });

  el('prev').addEventListener('click', () => change(-1));
  el('next').addEventListener('click', () => change(1));
  el('surprise').addEventListener('click', () => open(sketches[Math.floor(Math.random() * sketches.length)]));
  el('frame').addEventListener('click', () => showFrame(true));
  el('live').addEventListener('click', () => showFrame(false));
  el('toggle').addEventListener('click', () => playback(!paused));
  el('reset').addEventListener('click', reset);
  el('audio').addEventListener('click', () => {
    const enabled = view.scene.toggleSound();
    setButton(el('audio'), enabled ? 'sound' : 'muted', enabled ? 'Mute sound' : 'Enable sound');
  });
  el('expand-view').addEventListener('click', expand);
  document.addEventListener('fullscreenchange', fullscreenState);
  motion.addEventListener('change', () => {
    if (motion.matches) playback(true);
  });

  route();
}
