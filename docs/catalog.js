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
    source: 'city.js#L61', ratio: 2,
    original: 'Move right to darken the sky and reveal the stars. The 2015 sketch runs at 30 frames per second.',
    both: 'Move across either sky to change the time of day in both cities.'
  },
  {
    id: 'smpte', name: 'SMPTE', category: 'Motion', make: smpte,
    detail: 'Film countdown',
    hint: 'Press and hold to freeze the countdown. Release to roll the film again.',
    source: 'studies.js#L21', ratio: 16 / 9,
    original: 'Hold to freeze the sweep. The 2015 countdown advances one step every 65 frames.',
    both: 'Hold either countdown to freeze both. Notice where each sweep begins.'
  },
  {
    id: 'rain', name: 'Rain', category: 'Motion', make: rain,
    detail: 'Particle trails',
    caption: 'Bend a downpour with a little wind.',
    hint: 'Press and drag to send the rain sideways. Release to let it fall straight down.',
    source: 'particles.js#L110', ratio: 4 / 3,
    original: 'Hold and drag to scatter new drops. Rain and Harmonic have identical code in the 2015 archive.',
    both: 'Drag in either pane to change the rain. In 2015, Rain and Harmonic used identical code.'
  },
  {
    id: 'angrypigs', name: 'Angry Pigs', category: 'Physics', make: angryPigs, load: loadPhysics,
    detail: 'Arcade game',
    hint: 'Tap to start, then tap the birds before they reach the pigs. Eleven hits advance a wave. Tap to retry.',
    source: 'physics.js#L203', ratio: 2,
    original: 'Click the birds to protect the pigs. Press Space after game over to restart, or tap on a touchscreen.',
    both: 'The original starts immediately. Tap to start the remake, then aim in either pane. Space restarts a finished game.'
  },
  {
    id: 'harmonic', name: 'Harmonic', category: 'Motion', make: harmonic,
    detail: 'Sine waves',
    caption: 'A thousand points, moving in waves.',
    hint: 'Move to bend the wave. Press and hold to wind the strands together.',
    source: 'particles.js#L14', ratio: 4 / 3,
    original: 'Hold and drag to scatter new drops. The 2015 Harmonic and Rain files are identical.',
    both: 'The 2015 Harmonic and Rain files are identical. Drag in either pane to scatter drops and twist the new wave.'
  },
  {
    id: 'loupe', name: 'Loupe', category: 'Interactive', make: loupe, load: loadHarbor,
    detail: 'A handheld lens',
    hint: 'Move the 4× lens across the harbor. Can you find the otter with a starfish?',
    source: 'studies.js#L186', ratio: 4 / 3,
    original: 'Move to magnify a 50-pixel square four times. The original lens uses a circular mask.',
    both: 'Move over either harbor. The original magnifies the screen pixels. The new lens samples the full image.'
  },
  {
    id: 'circle', name: 'Circle', category: 'Math', make: circle,
    detail: 'Point geometry',
    caption: 'Trace a circle, one point at a time.',
    hint: 'Move horizontally to change the number of points. Move up and down to twist the rings.',
    source: 'particles.js#L150', ratio: 1,
    original: 'This still circle plots two points for each x coordinate, using both roots of the circle equation.',
    both: 'The original circle stays still. Move over either pane to change the number of points and twist the rings.'
  },
  {
    id: 'lights', name: 'Lights', category: 'Interactive', make: lights,
    detail: 'A passing signal',
    hint: 'Press and drag to bring a small moon into the path of ten pulsing lights.',
    source: 'studies.js#L80', ratio: 4 / 3,
    original: 'Hold and drag to place a disk among ten pulsing lights.',
    both: 'Press and drag on either side to move both disks through the lights.'
  },
  {
    id: 'mergesort', name: 'Merge Sort', category: 'Math', make: merge,
    detail: 'An animated merge',
    hint: 'Follow the smaller number from each row into the sorted result. Tap to replay the merge.',
    source: 'studies.js#L129', ratio: 4 / 3,
    original: 'The 2015 sketch printed its result in the console and left the drawing area empty. Restart to run it again.',
    both: 'The original prints its answer in the console. Tap either pane to replay the animated merge.'
  },
  {
    id: 'buildings', name: 'Buildings', category: 'Math', make: buildings,
    detail: 'A city built from sine',
    hint: 'Move horizontally to change the sky. Move vertically to change the height of the wave.',
    source: 'city.js#L138', ratio: 2,
    original: 'Move right to darken the sky. This version of the Nightfall skyline runs at 20 frames per second.',
    both: 'Move across either city to darken both skies. Move up and down to reshape the new skyline.'
  },
  {
    id: 'box2dtest', name: 'Box2D Test', category: 'Physics', make: box, load: loadPhysics,
    detail: 'Rigid body simulation',
    hint: 'Click or tap to drop a new block at that point. Watch where the marked end lands.',
    source: 'physics.js#L15', ratio: 4 / 3,
    original: 'Press any key in the sketch to reset the block. On a touchscreen, tap to reset.',
    both: 'Press in either pane. The original block drops from its fixed starting point and the new one drops where you press.'
  }
];

export const byId = new Map(sketches.map(sketch => [sketch.id, sketch]));
export const featured = ['harmonic', 'nightfall', 'rain', 'circle'].map(id => byId.get(id));
