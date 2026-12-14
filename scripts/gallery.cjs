// Run against a local preview or the deployed GitHub Pages URL.
const assert = require('node:assert/strict');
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

async function painted(page) {
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#stage');
    const g = canvas.getContext('2d');
    const pixels = g.getImageData(0, 0, canvas.width, canvas.height).data;
    const first = pixels.slice(0, 3);

    for (let i = 0; i < pixels.length; i += 16) {
      if (pixels[i] !== first[0] || pixels[i + 1] !== first[1] || pixels[i + 2] !== first[2]) return true;
    }

    return false;
  });
}

async function checkCollection(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  monitor(page);
  await page.goto(base);
  await page.waitForSelector('.card');
  const ids = await page.locator('.card').evaluateAll(links => links.map(a => a.hash.slice(1)));
  assert.equal(new Set(ids).size, 11);

  await page.click('#animate');
  assert.equal(await page.getAttribute('#animate', 'aria-label'), 'Play preview');
  await page.click('#forward');
  assert.equal(await page.textContent('#headline'), 'Nightfall');
  await page.click('#back');
  await accessibility(page, 'Gallery');

  for (const [name, count] of [['Interactive', 3], ['Motion', 3], ['Math', 3], ['Physics', 2], ['All', 11]]) {
    await page.getByRole('button', { name, exact: true }).click();
    assert.equal(await page.locator('.card:visible').count(), count);
  }

  await page.click('#about-button');
  await accessibility(page, 'About');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#about', { state: 'hidden' });

  for (const id of ids) {
    await page.click('.card[href="#' + id + '"]');
    await page.waitForSelector('#stage[data-id="' + id + '"]:focus');
    assert.equal(new URL(page.url()).hash, '#' + id);
    await noOverflow(page);
    await painted(page);
    assert.equal(await page.getAttribute('#source', 'href'), 'https://github.com/seasalim/processing/tree/main/' + id);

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
    await page.click('#frame');
    await page.waitForFunction(id => {
      const image = document.querySelector('#original');
      return image.src.endsWith('/processing/' + id + '.png') && image.complete && image.naturalWidth > 0;
    }, id);
    assert.ok(await page.isHidden('#stage'));
    await page.click('#live');
    await painted(page);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#player', { state: 'hidden' });
    assert.equal(page.url(), base);
    console.log('Passed', id);
  }

  await page.click('#launch');
  await page.click('#expand-view');
  await page.waitForSelector('#expand-view[aria-label="Exit full screen"]');
  await page.click('#expand-view');
  await page.waitForSelector('#expand-view[aria-label="Enter full screen"]');
  await page.click('#next');
  assert.equal(await page.textContent('#name'), 'Loupe');
  await page.click('#prev');
  assert.equal(await page.textContent('#name'), 'Harmonic');
  await page.goBack();
  await page.waitForSelector('#player', { state: 'hidden' });
  await page.click('#surprise');
  await page.waitForSelector('#player[open]');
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
  await page.reload();
  await page.waitForSelector('#stage[data-id="loupe"]:focus');
  await page.tap('#player .dismiss');
  assert.equal(page.url(), base);

  for (const width of [320, 390, 560, 620, 768, 980, 1280]) {
    await page.setViewportSize({ width, height: 810 });
    await noOverflow(page);
    await page.tap('#launch');
    await page.waitForSelector('#stage[data-id="harmonic"]');
    await noOverflow(page);
    await page.tap('#player .dismiss');
    await page.waitForSelector('#player', { state: 'hidden' });
  }

  await page.close();
  console.log('Passed touch, deep links, reduced motion and responsive sizes');
}

async function main() {
  assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Unknown browser engine');
  const browser = await playwright[engine].launch();

  try {
    await checkCollection(browser);
    await checkTouch(browser);
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error, issues);
  process.exitCode = 1;
});
