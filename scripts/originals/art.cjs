// Export the procedurally drawn browser sprites to the standalone Java Mode sketch.
const { chromium } = require('../../.work/node_modules/playwright-core');
const path = require('node:path');
const fs = require('node:fs');

async function exportArt() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8823/');
    const sprites = await page.evaluate(async () => {
      const { gameArt } = await import('./originals/art.js');
      return Object.entries(gameArt()).map(([id, canvas]) => [id, canvas.toDataURL()]);
    });
    for (const [id, url] of sprites) {
      if (!/^[a-z]+\.(png|jpg)$/.test(id)) throw new Error('Unexpected sprite name');
      const dest = path.join(__dirname, '../../angrypigs/data', id.replace('.jpg', '.png'));
      fs.writeFileSync(dest, Buffer.from(url.split(',')[1], 'base64'));
      console.log(path.basename(dest));
    }
  } finally {
    await browser.close();
  }
}

exportArt();
