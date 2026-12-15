import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { devices, webkit } from 'playwright';

if (!process.argv[2]) throw Error('Pass the dist directory built from 4a78187.');
let root = resolve(process.argv[2]);
const current = resolve('dist');
async function entryScript(folder) {
  const html = await readFile(resolve(folder, 'index.html'), 'utf8');
  const src = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1];
  assert.ok(src, 'Missing module script in '+folder);
  return src;
}
const previousScript = await entryScript(root);
const currentScript = await entryScript(current);
assert.notEqual(previousScript, currentScript, 'The upgrade needs two different builds');
await Promise.all([stat(resolve(root, 'sw.js')), stat(resolve(current, 'sw.js'))]);
const types = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

// Change the files behind one origin, keeping both IndexedDB and the installed worker.
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = resolve(root, path === '/' ? 'index.html' : '.' + path);
    if (!file.startsWith(root + sep)) throw Error('Invalid asset path');
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});

async function snapshot(page) {
  return page.evaluate(async () => {
    const db = await new Promise((ok, fail) => {
      const request = indexedDB.open('gymtrack-db');
      request.onsuccess = () => ok(request.result);
      request.onerror = () => fail(request.error);
    });
    const read = (store, key) => new Promise((ok, fail) => {
      const request = db.transaction(store).objectStore(store).get(key);
      request.onsuccess = () => ok(request.result);
      request.onerror = () => fail(request.error);
    });
    try {
      return {
        version: db.version,
        program: await read('programs', 'five-day-40plus'),
        active: await read('settings', 'activeWorkout'),
        history: await read('workoutLogs', 'example-history'),
      };
    } finally {
      db.close();
    }
  });
}

// Closing the last controlled tab lets a waiting worker activate. A fast
// reopen can create another client of the old worker before it has shut down.
// Only retry that specific navigation. Never force activation over a live set.
async function reopenAfterUpgrade(context, url, before) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const page = await context.newPage();
    await page.goto(url);
    const script = page.locator('script[type="module"][src]').first();
    const src = await script.getAttribute('src');
    if (src === currentScript) return page;
    assert.equal(src, previousScript, 'Unexpected entry script during upgrade');
    let saved;
    try {
      saved = await snapshot(page);
    } catch (error) {
      // The old app can reload itself during the IndexedDB read. Accept
      // only a navigation to the expected bundle. The caller reads and
      // compares every saved record again on that page.
      if (!/Execution context was destroyed/.test(error.message)) throw error;
      await page.waitForLoadState('domcontentloaded');
      assert.equal(await script.getAttribute('src'), currentScript);
      return page;
    }
    assert.deepEqual(saved.active, before.active);
    assert.deepEqual(saved.history, before.history);
    assert.deepEqual(saved.program.days[1], before.program.days[1]);
    assert.equal(saved.version, before.version);
    console.log('Reopen', attempt, 'loaded the previous build. Closing its client.');
    await page.close();
    // A replacement worker needs time with no open clients. Back off only
    // after proving that WebKit served the old entry script.
    if (attempt < 3) await delay(attempt * 1000);
  }
  assert.fail('WebKit still served the previous build after three fresh navigations');
}

async function editOldData(page) {
  await page.evaluate(async () => {
    const db = await new Promise((ok, fail) => {
      const request = indexedDB.open('gymtrack-db');
      request.onsuccess = () => ok(request.result);
      request.onerror = () => fail(request.error);
    });
    const tx = db.transaction(['programs', 'workoutLogs'], 'readwrite');
    const programs = tx.objectStore('programs');
    const request = programs.get('five-day-40plus');
    request.onsuccess = () => {
      const program = request.result;
      program.days[1].exercises[0].notes = 'Custom setup';
      programs.put(program);
    };
    tx.objectStore('workoutLogs').put({
      id: 'example-history', date: new Date(2025, 5, 12),
      loggedExercises: [{ exerciseId: 'bench-press', sets: [{ weight: 50, reps: 9 }] }],
    });
    await new Promise((ok, fail) => {
      tx.oncomplete = ok;
      tx.onabort = () => fail(tx.error);
    });
    db.close();
  });
}

const browser = await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE || undefined });
try {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + server.address().port;
  const context = await browser.newContext({ ...devices['iPhone 13'], locale: 'fi-FI' });
  context.setDefaultTimeout(12000);
  const old = await context.newPage();
  const tap = name => old.getByRole('button', { name, exact: true }).tap();
  await old.goto(url);
  await tap('Select Day');
  await tap('Start Day 4 - Lower B');
  for (let i = 0; i < 3; i++) await tap('Next');
  await old.getByLabel('Weight', { exact: true }).fill('42,5');
  await old.getByLabel('Reps', { exact: true }).fill('12');
  await tap('RIR 0');
  await tap('Log set 1');
  await old.getByRole('button', { name: 'Log set 2', exact: true }).waitFor();
  await old.waitForFunction(() => !!navigator.serviceWorker.controller);
  await editOldData(old);
  const before = await snapshot(old);
  assert.equal(before.active.workout.loggedExercises[3].sets[0].weight, 42.5);
  assert.equal(before.active.workout.loggedExercises[3].sets[0].rir, 0);
  assert.equal(before.program.days[3].exercises[3].restSeconds, undefined);

  root = current;
  await old.evaluate(async () => (await navigator.serviceWorker.ready).update().then(() => true));
  await old.waitForFunction(async () => !!(await navigator.serviceWorker.ready).waiting);
  assert.equal(await old.locator('.training-header').count(), 0);
  await old.close();
  const page = await reopenAfterUpgrade(context, url, before);
  await page.locator('.training-header button.motion-open').waitFor();
  const after = await snapshot(page);
  assert.deepEqual(after.active, before.active);
  assert.deepEqual(after.history, before.history);
  assert.equal(after.version, before.version);
  assert.equal(after.program.days[3].exercises[3].restSeconds, 90);
  assert.deepEqual(after.program.days[1], before.program.days[1]);
  // A stopped origin leaves WebKit's service worker in control of cached requests.
  await new Promise(resolve => server.close(resolve));
  await page.locator('button.motion-open').tap();
  await page.getByRole('dialog', { name: 'Hack-kyykky' }).waitFor();
  await page.locator('.motion-stage canvas').waitFor();
  console.log('Passed: 40+ upgrade, edited day, active workout, history and offline guide.');
} finally {
  await browser.close();
  if (server.listening) server.close();
}
