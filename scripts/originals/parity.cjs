// Recreate the Java2D captures with identical seeds, input and frame counts.
const assert = require('node:assert/strict');
const playwright = require('../../.work/node_modules/playwright-core');
const base = process.argv[2] ?? 'http://127.0.0.1:8823/';
const engine = process.argv[3] ?? 'chromium';

async function checkFrames() {
  const { sketches } = await import('./catalog.js');
  const { Surface } = await import('./originals/surface.js');
  const { open } = await import('./vendor/originals.js');
  const { loadHarbor } = await import('./sketches/studies.js');
  await loadHarbor();

  const results = [];
  for (const { id } of sketches) {
    const canvas = document.createElement('canvas');
    let output;
    const surface = new Surface(canvas, id, text => output = text, { tone() {} });
    // Java's String.hashCode(), as used by scripts/Smoke.java.
    let seed = 0;
    for (const c of id) seed = 31 * seed + c.charCodeAt(0) | 0;
    const app = open(id, surface, seed);
    const { width, height } = canvas;
    const x = { nightfall: .9, buildings: .5, loupe: .45 }[id] ?? .75;
    // Smoke sets the fields without triggering mouseMoved() in Angry Pigs.
    if (id !== 'angrypigs') app.move(Math.floor(width * x), height / 2);
    for (let frame = 0; frame < (id === 'smpte' ? 160 : 24); frame++) {
      if (id !== 'rain' && id !== 'angrypigs') {
        if (frame === 6) app.mouse(true);
        if (frame === 12) app.mouse(false);
      }
      surface.g.resetTransform();
      app.tick();
    }
    app.dispose();

    const reference = new Image();
    reference.src = 'processing/' + id + '.png';
    await reference.decode();
    if (reference.width !== width || reference.height !== height) throw new Error(id + ' changed dimensions');

    const actual = surface.g.getImageData(0, 0, width, height).data;
    surface.g.resetTransform();
    surface.g.drawImage(reference, 0, 0);
    const expected = surface.g.getImageData(0, 0, width, height).data;
    let delta = 0;
    let marked = 0;
    for (let i = 0; i < actual.length; i += 4) {
      for (let channel = 0; channel < 3; channel++) {
        delta += Math.abs(expected[i + channel] - actual[i + channel]);
      }
      if (actual[i] !== actual[0] || actual[i + 1] !== actual[1] || actual[i + 2] !== actual[2]) marked++;
    }
    const mean = delta / (width * height * 3);
    results.push({ id, mean, marked, output, fps: surface.fps });
  }
  return results;
}

async function checkGame() {
  const { Original } = await import('./originals/player.js');
  const game = new Original(document.createElement('canvas'), 'angrypigs', () => {}, 2015);
  const cues = [];
  const { surface } = game;
  let position, score, wave;
  // Observe the original drawing commands without adding test hooks to the game.
  surface.sound = id => cues.push(id);
  surface.image = id => {
    if (id !== 'bird.png') return;
    const { e, f } = surface.g.getTransform();
    position = { x: e / 768, y: f / 384 };
  };
  surface.text = value => {
    if (value.startsWith('SCORE:')) score = Number(value.slice(6));
    if (value.startsWith('WAVE:')) wave = value;
  };
  game.tick();
  const gains = [];
  for (let n = 0; n < 11; n++) {
    game.move(position);
    game.tick();
    const before = score;
    game.press(false);
    game.release();
    game.move({ x: .5, y: .1 });
    game.tick();
    gains.push(score - before);
    if (n < 10) for (let k = 0; k < 15; k++) game.tick();
  }
  const secondWave = wave;
  for (let i = 0; i < 1200 && !game.app.gameOver(); i++) game.tick();
  const over = game.app.gameOver();
  game.press(true);
  game.release();
  game.tick();
  game.destroy();
  return { gains, secondWave, over, wave, score, cues };
}

async function main() {
  const browser = await playwright[engine].launch();
  try {
    const page = await browser.newPage();
    await page.goto(base);
    const results = await page.evaluate(checkFrames);
    assert.equal(results.length, 10);
    const fps = { buildings: 20, nightfall: 30, angrypigs: 30, lights: 120, circle: 1 };
    for (const { id, mean, marked, output, fps: rate } of results) {
      console.log(id, 'mean absolute channel difference', mean.toFixed(3), 'of 255');
      assert.equal(rate, fps[id] ?? 60, id + ' frame rate');
      if (id === 'mergesort') {
        assert.equal(output, '[0] 1\n[1] 5\n[2] 10\n[3] 15\n[4] 25\n[5] 30\n');
        assert.equal(marked, 0, 'The original drawing area is empty');
      } else {
        assert.ok(marked > 300, id + ' is blank');
      }
      // Browser font metrics, edge smoothing and JPEG interpolation differ from Java2D.
      assert.ok(mean < 6, id + ' no longer matches the Processing reference frame');
    }
    const game = await page.evaluate(checkGame);
    // A running frame earns a point. The wave intermission starts on hit eleven.
    assert.deepEqual(game.gains, [...Array(10).fill(101), 100]);
    assert.equal(game.secondWave, 'WAVE: 02-0');
    assert.ok(game.over);
    assert.equal(game.wave, 'WAVE: 01-0');
    assert.equal(game.score, 1);
    assert.deepEqual(game.cues, [...Array(11).fill('fire.mp3'), 'die.mp3', 'launch.mp3']);
    console.log('Passed original game scoring, waves, collisions and touch restart');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
