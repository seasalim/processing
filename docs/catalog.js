import { harmonic, rain, circle } from './sketches/particles.js';
import { nightfall, buildings } from './sketches/city.js';
import { smpte, lights, merge, loupe, loadHarbor } from './sketches/studies.js';
import { angryPigs, box, loadPhysics } from './sketches/physics.js';

export const sketches = [
  {
    id: 'nightfall', name: 'Nightfall', category: 'Interactive', make: nightfall,
    detail: 'A skyline at dusk',
    caption: 'Watch the city light up at dusk.',
    hint: 'Move left for daylight and right for night. Watch the windows wake up.',
    original: 'A grayscale skyline whose sky darkens as the mouse moves right.'
  },
  {
    id: 'smpte', name: 'SMPTE', category: 'Motion', make: smpte,
    detail: 'Film countdown',
    hint: 'Press and hold to freeze the countdown. Release to roll the film again.',
    original: 'A looping countdown from ten to zero with a sweeping second hand.'
  },
  {
    id: 'rain', name: 'Rain', category: 'Motion', make: rain,
    detail: 'Particle trails',
    caption: 'Bend a downpour with a little wind.',
    hint: 'Press and drag to send the rain sideways. Release to let it fall straight down.',
    original: 'A thousand overlapping blue droplets beneath a rotating grid. Harmonic shares this code.'
  },
  {
    id: 'angrypigs', name: 'Angry Pigs', category: 'Physics', make: angryPigs, load: loadPhysics,
    detail: 'Arcade game',
    hint: 'Tap to start, then tap the birds before they reach the pigs. Eleven hits advance a wave. Tap to retry.',
    original: 'The arcade game in Java Mode, with a new cast of hand-drawn characters.'
  },
  {
    id: 'harmonic', name: 'Harmonic', category: 'Motion', make: harmonic,
    detail: 'Sine waves',
    caption: 'A thousand points, moving in waves.',
    hint: 'Move to bend the wave. Press and hold to wind the strands together.',
    original: 'The same falling particles as Rain. The browser version follows the sine term into a new shape.'
  },
  {
    id: 'loupe', name: 'Loupe', category: 'Interactive', make: loupe, load: loadHarbor,
    detail: 'A handheld lens',
    hint: 'Move the 4× lens across the harbor. Can you find the otter with a starfish?',
    original: 'A circular mask magnifies a new harbor illustration four times.'
  },
  {
    id: 'circle', name: 'Circle', category: 'Math', make: circle,
    detail: 'Point geometry',
    caption: 'Trace a circle, one point at a time.',
    hint: 'Move horizontally to change the number of points. Move up and down to twist the rings.',
    original: 'Two points for every x coordinate make a circle from the square root of r² − x².'
  },
  {
    id: 'lights', name: 'Lights', category: 'Interactive', make: lights,
    detail: 'A passing signal',
    hint: 'Press and drag to bring a small moon into the path of ten pulsing lights.',
    original: 'Ten lights pulse in sequence. Pressing adds a small disk.'
  },
  {
    id: 'mergesort', name: 'Merge Sort', category: 'Math', make: merge,
    detail: 'An animated merge',
    hint: 'Follow the smaller number from each row into the sorted result. Tap to replay the merge.',
    original: 'The merge step with the original six numbers, now visible in the sketch window.'
  },
  {
    id: 'buildings', name: 'Buildings', category: 'Math', make: buildings,
    detail: 'A city built from sine',
    hint: 'Move horizontally to change the sky. Move vertically to change the height of the wave.',
    original: 'The earlier skyline study. Its window grid follows the absolute value of a sine wave.'
  },
  {
    id: 'box2dtest', name: 'Box2D Test', category: 'Physics', make: box, load: loadPhysics,
    detail: 'Rigid body simulation',
    hint: 'Click or tap to drop a new block at that point. Watch where the marked end lands.',
    original: 'A single block drops onto a floor in JBox2D. Any key resets the scene.'
  }
];

export const byId = new Map(sketches.map(sketch => [sketch.id, sketch]));
export const featured = ['harmonic', 'nightfall', 'rain', 'circle'].map(id => byId.get(id));
