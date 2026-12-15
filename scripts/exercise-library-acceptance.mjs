import assert from 'node:assert/strict';
import { devices, webkit } from 'playwright';
import { preview } from 'vite';

const browser = await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE || undefined });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const page = await browser.newPage({ ...devices['iPhone 13'], locale: 'fi-FI', deviceScaleFactor: 1 });
const button = name => page.getByRole('button', { name, exact: true });
const search = page.getByRole('searchbox');
const form = page.locator('.catalog-editor');
const field = key => form.locator('[name="' + key + '"]');
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.setDefaultTimeout(8000);

async function fit() {
  const issues = await page.evaluate(() => {
    const visible = [...document.querySelectorAll('.catalog, .catalog-editor, dialog[open], .workout-sheet-content')];
    const overflow = visible.filter(el => el.scrollWidth > el.clientWidth + 1);
    const small = [...document.querySelectorAll('.catalog :is(button,input,select), .catalog-editor :is(input,textarea,select,button,summary)')]
      .filter(el => el.getClientRects().length && Math.min(el.offsetWidth, el.offsetHeight) < 44);
    return [...overflow, ...small].map(el => el.outerHTML.slice(0, 100));
  });
  assert.deepEqual(issues, []);
}

async function savedExercises() {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const open = indexedDB.open('gymtrack-db');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    try {
      return await new Promise((resolve, reject) => {
        const get = db.transaction('exercises').objectStore('exercises').getAll();
        get.onsuccess = () => resolve(get.result);
        get.onerror = () => reject(get.error);
      });
    } finally { db.close(); }
  });
}

async function capture(file) {
  if (process.env.GYM_SCREENSHOTS) await page.screenshot({ path: process.env.GYM_SCREENSHOTS + '/' + file + '.png' });
}

let stopped = false;
try {
  await page.goto(server.resolvedUrls.local[0]);
  await button('Liikekirjasto').tap();
  await button('Kaikki (82)').waitFor();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await server.close();
  stopped = true;
  await page.waitForFunction(() => document.querySelector('.catalog img')?.naturalWidth > 0);
  assert.ok((await search.boundingBox()).y >= 52);
  assert.equal(await page.locator('.catalog-row img').count(), 82);
  await capture('liikekirjasto');
  for (const [width, height] of [[844, 390], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await button('Suodata').tap();
    await fit();
    await page.getByLabel('Lihasryhmä').selectOption('Quads');
    await search.fill('Hack Squat');
    assert.equal(await page.locator('.catalog-row').count(), 1);
    await button('Tyhjennä').tap();
    await button('Suodata').tap();
  }
  await search.fill('RDL');
  assert.ok(await page.locator('.catalog-row').count() > 0);
  await search.fill('hack-kyykky');
  const hack = button('Avaa liikeohje: Hack-kyykky');
  await hack.tap();
  await page.locator('.motion-sheet canvas').waitFor();
  await button('Sulje').tap();
  await page.waitForFunction(() => document.activeElement?.classList.contains('catalog-row'));
  assert.equal(await search.inputValue(), 'hack-kyykky');
  await button('Lisää liike').tap();
  await fit();
  await page.setViewportSize({ width: 390, height: 844 });
  await field('name').fill('Taljasoutu istuen');
  await field('muscleGroup').selectOption('Back');
  await field('category').selectOption('Pull');
  await field('fi').fill('Istuimen säätö 4. Käytä kapeaa kahvaa.');
  await field('fi').blur();
  await capture('lisaa-liike');
  await form.locator('summary').tap();
  await field('aliases').fill('Kapea soutu, Low row');
  await field('en').fill('Seat 4');
  await fit();
  await form.locator('[type=submit]').tap();
  await button('Muokkaa: Taljasoutu istuen').tap();
  const [original] = await savedExercises();
  assert.ok(original.isCustom && original.id);
  await field('name').fill('Soutu alataljassa');
  await form.locator('[type=submit]').tap();
  await button('Muokkaa: Soutu alataljassa').waitFor();
  const rows = await savedExercises();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, original.id);
  assert.deepEqual(rows[0].description, original.description);
  assert.deepEqual(rows[0].aliases, ['Kapea soutu', 'Low row']);
  await page.reload();
  await button('Liikekirjasto').tap();
  await search.fill('low row');
  await button('Muokkaa: Soutu alataljassa').tap();
  assert.equal(await field('fi').inputValue(), original.description.fi);
  await field('name').fill('Peruttu');
  await button('Peruuta').tap();
  await button('Muokkaa: Soutu alataljassa').waitFor();
  await button('← Takaisin').tap();
  await button('Start empty workout').tap();
  await button('Lisää liike').tap();
  await search.fill('Hack Squat');
  await hack.tap();
  await page.locator('.motion-sheet canvas').waitFor();
  await page.locator('.motion-sheet').getByRole('button', { name: 'Sulje' }).tap();
  assert.equal(await search.inputValue(), 'Hack Squat');
  await search.fill('kapea soutu');
  await fit();
  await button('Avaa liikeohje: Soutu alataljassa').tap();
  await page.getByText(original.description.fi).waitFor();
  await page.getByRole('dialog', { name: 'Soutu alataljassa' }).getByRole('button', { name: 'Sulje' }).tap();
  await button('Lisää: Soutu alataljassa').tap();
  await button('Liikeohje').tap();
  await page.getByText(original.description.fi).waitFor();
  assert.deepEqual(errors, []);
  console.log('Offline library, guides, editor, stable ID, reload, workout picker and text guide passed.');
} finally {
  if (!stopped) await server.close();
  await browser.close();
}
