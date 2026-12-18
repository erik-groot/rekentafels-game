// Maakt de PNG-iconen (PWA + iPad-beginscherm) uit public/favicon.svg.
// Eenmalig nodig; de PNG's staan in git. Vereist Playwright.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const targets = [
  { file: 'icon-192.png', size: 192, pad: 0, round: true },
  { file: 'icon-512.png', size: 512, pad: 0, round: true },
  // Maskable: tot de rand gevuld; katje en huis staan binnen de veilige cirkel.
  { file: 'icon-maskable-512.png', size: 512, pad: 0, round: false },
  { file: 'apple-touch-icon.png', size: 180, pad: 0, round: false },
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const t of targets) {
  // Zonder afgeronde hoeken voor iOS/maskable: het systeem rondt zelf af.
  const body = t.round ? svg : svg.replace('rx="112"', 'rx="0"');
  const inner = Math.round(t.size * (1 - t.pad * 2));
  await page.setViewportSize({ width: t.size, height: t.size });
  await page.setContent(
    `<html><body style="margin:0;background:${t.round ? 'transparent' : '#9FCDE6'};display:grid;place-items:center;width:${t.size}px;height:${t.size}px">` +
      `<div style="width:${inner}px;height:${inner}px">${body.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`,
  );
  await page.screenshot({ path: new URL(`../public/${t.file}`, import.meta.url).pathname, omitBackground: t.round });
  console.log('gemaakt:', t.file);
}
await browser.close();
