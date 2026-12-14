// Run against a local preview or the deployed GitHub Pages URL.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const fromWork = createRequire(path.resolve(__dirname, '../.work/local.cjs'));
const playwright = fromWork('playwright-core');
const base = process.argv[2] ?? 'http://127.0.0.1:8823/';
const engine = process.argv[3] ?? 'chromium';
const issues = [];

function monitor(page) {
  page.setDefaultTimeout(15000);
  page.on('pageerror', err => issues.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') issues.push(msg.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) issues.push(response.url() + ' ' + response.status());
  });
}

async function accessibility(page, label) {
  // Check the finished dialog, including its final foreground and background colors.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map(a => a.finished)));
  await page.addScriptTag({ path: fromWork.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    });

    return report.violations.map(rule => [rule.id, rule.nodes.map(n => [n.target, n.failureSummary])]);
  });
  assert.deepEqual(violations, [], label + ' accessibility ' + JSON.stringify(violations));
}

async function noOverflow(page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    const player = document.querySelector('dialog[open]');
    return root.scrollWidth > root.clientWidth + 1 ||
      !!player && player.scrollWidth > player.clientWidth + 1;
  });
  assert.ok(!overflow, 'Horizontal overflow at ' + JSON.stringify(page.viewportSize()));
}

async function checkRows(page, expected) {
  const counts = await page.locator('.card:visible').evaluateAll(cards => {
    const rows = new Map();
    for (const card of cards) {
      const y = card.offsetTop;
      rows.set(y, (rows.get(y) ?? 0) + 1);
    }
    return [...rows.values()];
  });
  assert.deepEqual(counts, expected, 'Card layout at ' + page.viewportSize().width);
}

async function painted(page, selector = '#stage') {
  await page.waitForFunction(selector => {
    const canvas = document.querySelector(selector);
    const g = canvas.getContext('2d');
    const pixels = g.getImageData(0, 0, canvas.width, canvas.height).data;
    const first = pixels.slice(0, 3);

    for (let i = 0; i < pixels.length; i += 16) {
      if (pixels[i] !== first[0] || pixels[i + 1] !== first[1] || pixels[i + 2] !== first[2]) return true;
    }

    return false;
  }, selector);
}

async function version(page, id, mode) {
  const suffix = mode === 'reimagined' ? '' : '/' + mode;
  await page.waitForSelector('#player[data-mode="' + mode + '"] .panes[aria-busy="false"]');
  assert.equal(new URL(page.url()).hash, '#' + id + suffix);
  assert.equal(await page.isVisible('#loading'), false, id + ' ' + mode + ' failed to load');
  assert.equal(await page.getAttribute('.switch [aria-pressed=true]', 'data-mode'), mode);
  assert.equal(await page.isVisible('#stage'), mode !== 'original');
  assert.equal(await page.isVisible('#original'), mode !== 'reimagined');
  assert.equal(await page.isVisible('#source'), mode !== 'original');
  assert.equal(await page.isVisible('#archive'), mode !== 'reimagined');
  await noOverflow(page);
}

async function checkSources(page, id) {
  const repo = 'https://github.com/seasalim/processing/blob/';
  const file = id + '/' + id + '.pde';
  const revision = '89f2e1650df57c17fecf9a7405cc1bba7da00c1f';
  assert.equal(await page.getAttribute('#archive', 'href'), repo + revision + '/' + file);
  assert.equal(await page.getAttribute('#old-pde', 'href'), repo + 'main/' + file);
  assert.equal(await page.getAttribute('#new-pde', 'href'), repo + 'main/reimagined/' + file);
  for (const folder of ['..', '../reimagined']) {
    assert.ok(fs.existsSync(path.resolve(__dirname, folder, file)), 'Missing ' + folder + '/' + file);
  }
  const source = await page.getAttribute('#source', 'href');
  assert.ok(source.startsWith(repo + 'main/docs/sketches/'));
  const [js, line] = source.slice((repo + 'main/').length).split('#L');
  const lines = fs.readFileSync(path.resolve(__dirname, '..', js), 'utf8').split('\n');
  const entry = { box2dtest: 'box', angrypigs: 'angryPigs', mergesort: 'merge' }[id] ?? id;
  assert.ok(lines[Number(line) - 1]?.startsWith('export function ' + entry + '('), 'Stale link ' + source);
}

async function checkCollection(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  monitor(page);
  await page.goto(base);
  await page.waitForSelector('.card');
  const ids = await page.locator('.card').evaluateAll(links => links.map(a => a.hash.slice(1)));
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10);
  assert.ok(!ids.includes('harmonic'));
  assert.equal(await page.textContent('#count'), '10');

  await page.click('#animate');
  assert.equal(await page.getAttribute('#animate', 'aria-label'), 'Play preview');
  assert.equal(await page.textContent('#total'), '03');
  for (const title of ['Nightfall', 'Rain', 'Circle']) {
    const id = title.toLowerCase();
    assert.equal(await page.textContent('#headline'), title);
    assert.equal(await page.getAttribute('#launch', 'href'), '#' + id);
    assert.equal(await page.getAttribute('#compare-feature', 'href'), '#' + id + '/compare');
    await page.click('#forward');
  }
  assert.equal(await page.textContent('#current'), '01');
  await page.click('#back');
  assert.equal(await page.textContent('#headline'), 'Circle');
  await page.click('#forward');
  await accessibility(page, 'Gallery');

  for (const [name, count] of [['Interactive', 3], ['Motion', 2], ['Math', 3], ['Physics', 2], ['All', 10]]) {
    await page.getByRole('button', { name, exact: true }).click();
    assert.equal(await page.locator('.card:visible').count(), count);
    assert.equal(await page.textContent('#count'), String(count));
    await checkRows(page, name === 'All' ? [3, 3, 4] : [count]);
  }

  await page.click('#about-button');
  await accessibility(page, 'About');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#about', { state: 'hidden' });

  for (const id of ids) {
    await page.click('.card[href="#' + id + '"]');
    await page.waitForSelector('#stage[data-id="' + id + '"]:focus');
    await version(page, id, 'reimagined');
    await painted(page);
    await checkSources(page, id);

    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Space');

    if (id === 'angrypigs') {
      const supportsAudio = await page.evaluate(() => !!window.AudioContext);
      assert.equal(await page.isVisible('#audio'), supportsAudio);

      if (supportsAudio) {
        await page.click('#audio');
        assert.equal(await page.getAttribute('#audio', 'aria-label'), 'Mute sound');
      }

      await page.click('#stage');
      if (supportsAudio) await page.click('#audio');
      await accessibility(page, 'Player');
    }

    await page.click('#toggle');
    assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Play sketch');
    await page.click('#reset');
    await page.click('#classic');
    await version(page, id, 'original');
    if (id === 'mergesort') {
      assert.equal(await page.textContent('#console pre'), '[0] 1\n[1] 5\n[2] 10\n[3] 15\n[4] 25\n[5] 30\n');
      await accessibility(page, 'Original console');
    } else {
      await painted(page, '#original');
    }
    await page.click('#compare');
    await version(page, id, 'compare');
    const a = await page.locator('#original').boundingBox();
    const b = await page.locator('#stage').boundingBox();
    assert.ok(a.x + a.width <= b.x && a.y === b.y, 'Expected side-by-side panes');
    await page.click('#toggle');
    assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Pause both sketches');
    if (id === 'angrypigs' && await page.isVisible('#audio')) {
      await page.click('#audio');
      assert.equal(await page.getAttribute('#audio', 'aria-label'), 'Mute original sound');
      await page.click('#audio');
    }
    await page.click('#reset');
    await version(page, id, 'compare');
    await page.click('#live');
    await version(page, id, 'reimagined');
    await painted(page);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#player', { state: 'hidden' });
    assert.equal(page.url(), base);
    console.log('Passed', id);
  }

  await page.click('#compare-feature');
  await version(page, 'nightfall', 'compare');
  await accessibility(page, 'Side by side');
  await page.click('#expand-view');
  await page.waitForSelector('#expand-view[aria-label="Exit full screen"]');
  await page.click('#expand-view');
  await page.waitForSelector('#expand-view[aria-label="Enter full screen"]');
  await page.click('#next');
  await version(page, 'circle', 'compare');
  assert.equal(await page.textContent('#name'), 'Circle');
  await page.click('#prev');
  await version(page, 'nightfall', 'compare');
  assert.equal(await page.textContent('#name'), 'Nightfall');
  await page.goBack();
  await page.waitForSelector('#player', { state: 'hidden' });
  await page.click('#surprise');
  await page.waitForSelector('#player[open]');
  await page.goto(base + 'credits.html');
  await accessibility(page, 'Credits');
  assert.ok(await page.isVisible('a[href="vendor/fisica-source.zip"]'));
  for (const mode of ['reimagined', 'original', 'compare']) {
    const suffix = mode === 'reimagined' ? '' : '/' + mode;
    await page.goto(base + '#harmonic' + suffix);
    await page.waitForURL(base + '#rain' + suffix);
    await version(page, 'rain', mode);
    assert.equal(await page.textContent('#name'), 'Rain');
    await checkSources(page, 'rain');
    await page.click('#player .dismiss');
    await page.waitForSelector('#player', { state: 'hidden' });
    assert.equal(page.url(), base);
  }
  console.log('Passed legacy bookmarks in all three views');
  await page.close();
}

async function checkTouch(browser) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 812 }, isMobile: engine !== 'firefox',
    hasTouch: true, reducedMotion: 'reduce'
  });
  monitor(page);
  await page.goto(base + '#loupe');
  await page.waitForSelector('#stage[data-id="loupe"]:focus');
  await painted(page);
  assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Play sketch');
  await page.tap('#stage');
  assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Pause sketch');
  await page.tap('#compare');
  await version(page, 'loupe', 'compare');
  await page.tap('#original', { position: { x: 70, y: 85 } });
  const a = await page.locator('#original').boundingBox();
  const b = await page.locator('#stage').boundingBox();
  assert.ok(a.y + a.height <= b.y, 'Expected stacked panes on a phone');
  await page.reload();
  await page.waitForSelector('#stage[data-id="loupe"]:focus');
  await version(page, 'loupe', 'compare');
  assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Play both sketches');
  await page.tap('#classic');
  await page.reload();
  await version(page, 'loupe', 'original');
  await page.tap('#player .dismiss');
  assert.equal(page.url(), base);

  for (const width of [320, 390, 560, 620, 768, 980, 981, 1280]) {
    await page.setViewportSize({ width, height: 810 });
    await noOverflow(page);
    await checkRows(page, width <= 560 ? Array(10).fill(1) : width <= 980 ? Array(5).fill(2) : [3, 3, 4]);
    await page.tap('#launch');
    await page.waitForSelector('#stage[data-id="nightfall"]');
    await noOverflow(page);
    await page.tap('#compare');
    await version(page, 'nightfall', 'compare');
    await page.tap('#original', { position: { x: 75, y: 90 } });
    assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Pause both sketches');
    await page.tap('#player .dismiss');
    await page.waitForSelector('#player', { state: 'hidden' });
  }

  await page.goto(base + '#rain/compare');
  await version(page, 'rain', 'compare');
  for (const [width, height] of [[320, 568], [390, 844], [667, 375], [800, 600]]) {
    await page.setViewportSize({ width, height });
    await noOverflow(page);
    const extra = await page.locator('#player').evaluate(p => p.scrollHeight - p.clientHeight);
    assert.ok(extra <= 1, 'Instructions are clipped at ' + width + 'x' + height + ' by ' + extra);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    const labels = document.querySelectorAll('#player :is(a, button, strong, p, h2)');
    for (const label of labels) label.style.fontSize = parseFloat(getComputedStyle(label).fontSize) * 1.25 + 'px';
  });
  await noOverflow(page);
  await page.close();
  console.log('Passed touch, deep links, reduced motion and responsive sizes');
}

async function sharedControls(browser) {
  const page = await browser.newPage({ viewport: { width: 1240, height: 900 } });
  monitor(page);
  await page.goto(base + '#lights/compare');
  await version(page, 'lights', 'compare');

  // The gray and cream disks must both follow the pointer, from either canvas.
  for (const name of ['original', 'stage']) {
    const bounds = await page.locator('#' + name).boundingBox();
    const x = name === 'original' ? .22 : .77;
    await page.mouse.move(bounds.x + bounds.width * x, bounds.y + bounds.height * .18);
    await page.mouse.down();
    await page.waitForFunction(x => {
      function rgb(id) {
        const canvas = document.getElementById(id);
        return canvas.getContext('2d').getImageData(canvas.width * x, canvas.height * .18, 1, 1)
          .data.slice(0, 3).join(',');
      }
      return rgb('original') === '100,100,100' && rgb('stage') === '255,240,216';
    }, x);
    await page.mouse.up();
    await page.waitForFunction(x => {
      const c = document.getElementById('original');
      return c.getContext('2d').getImageData(c.width * x, c.height * .18, 1, 1).data[0] === 150;
    }, x);
  }

  await page.goto(base + '#smpte/compare');
  await version(page, 'smpte', 'compare');
  await page.evaluate(() => {
    window.fingerprints = () => ['original', 'stage'].map(id => {
      const c = document.getElementById(id);
      const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let hash = 0;
      for (let i = 0; i < data.length; i += 388) hash = (hash * 31 + data[i]) | 0;
      return hash;
    });
  });
  await page.click('#toggle');
  const first = await page.evaluate(() => window.fingerprints());
  await page.waitForTimeout(180);
  assert.deepEqual(await page.evaluate(() => window.fingerprints()), first, 'Pause both');
  await page.click('#toggle');
  await page.waitForFunction(first => window.fingerprints().every((f, i) => f !== first[i]), first);
  await page.focus('#original');
  await page.keyboard.down('Enter');
  await page.waitForTimeout(100);
  const frozen = await page.evaluate(() => window.fingerprints());
  await page.waitForTimeout(180);
  assert.deepEqual(await page.evaluate(() => window.fingerprints()), frozen, 'Hold both countdowns');
  await page.keyboard.up('Enter');
  await page.waitForFunction(was => window.fingerprints().every((f, i) => f !== was[i]), frozen);
  await page.close();
  console.log('Passed shared pointer, keyboard, pause and resume');
}

async function main() {
  assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Unknown browser engine');
  const browser = await playwright[engine].launch();

  try {
    await checkCollection(browser);
    await checkTouch(browser);
    await sharedControls(browser);
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error, issues);
  process.exitCode = 1;
});
