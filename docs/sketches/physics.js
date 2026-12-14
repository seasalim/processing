import { clamp, dot, gradient, two } from '../canvas.js';
import { drawBird, drawPig, hillside } from './farm.js';

// The thumbnail poses are illustrations. Only a live physics sketch needs the engine.
export async function loadPhysics() {
  await import('../vendor/planck.min.js');
}

function atScale(g, w, h, width, height) {
  const factor = Math.min(w / width, h / height);
  g.translate((w - width * factor) / 2, (h - height * factor) / 2);
  g.scale(factor, factor);
}

export function box(format) {
  let block;
  let world;
  let elapsed = 0;
  const scale = 30;

  function drop(p) {
    const { World, Box } = globalThis.planck;
    world = new World({ x: 0, y: 10 });
    const floor = world.createBody({ position: { x: 0, y: 460 / scale } });
    floor.createFixture(new Box(640 / scale, 20 / scale), { friction: .6 });
    block = world.createDynamicBody({
      position: { x: clamp(p.x * 640, 65, 575) / scale, y: clamp(p.y * 480, 55, 365) / scale },
      angularVelocity: p.x <= .5 ? .6 : -.6
    });
    block.createFixture(new Box(20 / scale, 50 / scale), {
      restitution: .45, friction: .6, density: 1
    });
  }

  if (format === 'play') drop({ x: .5, y: 250 / 480 });

  function draw({ g, w, h, t }, dt) {
    if (world) {
      elapsed += dt;

      while (elapsed >= 1 / 60) {
        world.step(1 / 60, 8, 3);
        elapsed -= 1 / 60;
      }
    }

    g.fillStyle = '#181a27';
    g.fillRect(0, 0, w, h);
    atScale(g, w, h, 640, 480);
    const body = block?.getPosition();
    const x = body ? body.x * scale : 320;
    const y = body ? body.y * scale : 208 + 80 * Math.sin(t * 3);
    g.fillStyle = '#434765';
    g.fillRect(-100, 440, 840, 3);
    g.fillStyle = '#080a12';
    g.beginPath();
    g.ellipse(x, 432, 60 - 20 * y / 440, 9, 0, 0, 2 * Math.PI);
    g.fill();
    g.translate(x, y);
    g.rotate(block?.getAngle() ?? .48 + t);
    if (!block) g.scale(2.1, 2.1);
    g.fillStyle = '#b45340';
    g.fillRect(-15, -47, 40, 100);
    g.fillStyle = '#ff985c';
    g.beginPath();
    g.roundRect(-20, -50, 40, 100, 3);
    g.fill();
    g.fillStyle = '#292234';
    dot(g, 0, -31, 5);
  }

  return { draw, press: drop };
}

export function gameSound() {
  let audio;
  let enabled = false;

  function tone(start, end, duration) {
    if (!enabled) return;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
    volume.gain.setValueAtTime(.09, now);
    volume.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start();
    oscillator.stop(now + duration);
  }

  function toggle() {
    audio ??= new AudioContext();
    enabled = !enabled;

    if (enabled) {
      audio.resume();
      tone(330, 880, .23);
    } else {
      audio.suspend();
    }

    return enabled;
  }

  return { tone, toggle, dispose: () => audio?.close() };
}

const SCALE = 32;
const FLOOR = 352;
const random = (low, high) => low + Math.random() * (high - low);

function createGame(sound) {
  const { World, Box, Circle } = globalThis.planck;
  const world = new World({ x: 0, y: 640 / SCALE });
  const platform = world.createBody({ position: { x: 384 / SCALE, y: (FLOOR + 16) / SCALE } });
  platform.createFixture(new Box(384 / SCALE, 16 / SCALE), { friction: .5 });

  const pigs = Array.from({ length: 16 }, (_, index) => {
    const x = 100 + index % 4 * 31;
    const y = FLOOR - 15 - Math.floor(index / 4) * 31;
    const pig = world.createDynamicBody({ position: { x: x / SCALE, y: y / SCALE } });
    pig.createFixture(new Box(15 / SCALE, 15 / SCALE), { density: .5, friction: .5 });
    return pig;
  });

  const birds = Array.from({ length: 10 }, () => {
    const body = world.createDynamicBody({ bullet: true, active: false });
    body.createFixture(new Circle(10 / SCALE), { density: 100, restitution: .5 });
    return { body, delay: 0 };
  });

  const game = { pigs, birds, wave: 1, hits: 0, score: 0, transition: 0, over: false };

  function launch(bird) {
    bird.body.setTransform({ x: 700 / SCALE, y: 326 / SCALE }, 0);
    bird.body.setLinearVelocity({ x: -random(275, 400) / SCALE, y: -random(515, 605) / SCALE });
    bird.body.setActive(true);
    bird.body.setAwake(true);
  }

  function step() {
    if (game.over) return;

    if (game.transition) {
      game.transition--;
      return;
    }

    game.score++;
    world.step(1 / 30, 8, 3);

    for (const bird of birds.slice(0, game.wave)) {
      if (bird.delay) {
        if (--bird.delay === 0) launch(bird);
        continue;
      }

      for (let edge = bird.body.getContactList(); edge; edge = edge.next) {
        if (pigs.includes(edge.other) && edge.contact.isTouching()) {
          game.over = true;
          sound.tone(300, 70, .45);
          return;
        }
      }

      if (bird.body.getPosition().x < -1 || !bird.body.isAwake()) launch(bird);
    }
  }

  function tap(x, y) {
    if (game.transition) return;
    sound.tone(900, 500, .085);

    for (const bird of birds.slice(0, game.wave)) {
      const pos = bird.body.getPosition();
      if (!bird.body.isActive() || Math.hypot(pos.x * SCALE - x, pos.y * SCALE - y) > 45) continue;

      bird.body.setActive(false);
      bird.delay = 15;
      game.score += 100;
      game.hits++;

      if (game.hits < 11) continue;
      game.hits = 0;
      if (game.wave === 10) continue;

      game.wave++;
      game.transition = 60;
      for (let j = 0; j < game.wave; j++) {
        birds[j].body.setActive(false);
        birds[j].delay = 1 + j * 9;
      }
    }
  }

  launch(birds[0]);
  sound.tone(330, 880, .24);
  return Object.assign(game, { tap, step });
}

export function angryPigs(format) {
  const sound = gameSound();
  let game;
  let elapsed = 0;
  let best = 0;

  function press(p) {
    if (!game || game.over) {
      game = createGame(sound);
      elapsed = 0;
    } else {
      game.tap(p.x * 768, p.y * 384);
    }
  }

  function draw({ g, w, h, p, t }, dt) {
    g.fillStyle = gradient(g, h, '#7edbff', '#e2fecb');
    g.fillRect(0, 0, w, h);

    if (format === 'card') {
      g.scale(w / 530, h / 335);
      g.translate(-28, -49);
      hillside(g, t);
      for (let i = 0; i < 16; i++) {
        drawPig(g, 115 + i % 4 * 38, 334 - Math.floor(i / 4) * 38, 0, 1.23);
      }
      drawBird(g, 390 - 70 * Math.sin(t), 142 - 26 * Math.sin(2 * t), t, 2.25);
      return;
    }

    atScale(g, w, h, 768, 384);
    hillside(g, t);
    elapsed += dt;
    while (elapsed >= 1 / 30) {
      game?.step();
      elapsed -= 1 / 30;
    }

    if (game) {
      best = Math.max(best, game.score);

      for (const pig of game.pigs) {
        const pos = pig.getPosition();
        drawPig(g, pos.x * SCALE, pos.y * SCALE, pig.getAngle());
      }

      for (const { body, delay } of game.birds.slice(0, game.wave)) {
        const pos = body.getPosition();

        if (body.isActive()) {
          drawBird(g, pos.x * SCALE, pos.y * SCALE, t);
        } else if (delay && !game.transition) {
          g.strokeStyle = 'rgba(255,255,255,' + delay / 15 + ')';
          g.lineWidth = 4;
          g.beginPath();
          g.arc(pos.x * SCALE, pos.y * SCALE, 30 - delay, 0, Math.PI * 2);
          g.stroke();
        }
      }
    } else {
      for (let i = 0; i < 16; i++) drawPig(g, 100 + i % 4 * 31, 337 - Math.floor(i / 4) * 31, 0);
      drawBird(g, 568, 164 + 12 * Math.sin(3 * t), t);
    }

    g.fillStyle = '#202348';
    g.font = 'bold 20px monospace';
    g.fillText('WAVE ' + two(game?.wave ?? 1) + '-' + (game?.hits ?? 0), 16, 30);
    g.fillText('SCORE ' + (game?.score ?? 0), 315, 30);
    g.fillText('BEST ' + best, 620, 30);

    if (!game || game.over || game.transition) {
      g.textAlign = 'center';
      g.font = 'bold 42px monospace';
      g.fillText(!game ? 'ANGRY PIGS' : game.over ? 'GAME OVER' : 'WAVE ' + game.wave, 384, 158);
      g.font = 'bold 22px monospace';
      if (!game || game.over) g.fillText(game ? 'Tap to retry' : 'Tap to start', 384, 204);
    }

    if (p.active) {
      g.strokeStyle = '#202348';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(p.x * 768, p.y * 384, 35, 0, Math.PI * 2);
      g.stroke();
      dot(g, p.x * 768, p.y * 384, 2.5);
    }
  }

  return { draw, press, toggleSound: sound.toggle, dispose: sound.dispose };
}
