import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const url = server.resolvedUrls.local[0];
let browser;

function button(page, name) {
  return page.getByRole('button', { name, exact: true });
}

async function logSet(page, weight, reps, number) {
  await page.getByLabel('Weight', { exact: true }).fill(weight);
  await page.getByLabel('Reps', { exact: true }).fill(reps);
  await button(page, 'Log set ' + number).click();
}

async function verifyResults(page) {
  await button(page, 'History').click();
  await page.getByText('2 sets', { exact: true }).waitFor();
  assert.equal(await page.locator('.workout-item').count(), 1);
  await button(page, 'Progress').click();
  for (const [exercise, weight, reps] of [['Bench Press', '60', '8'], ['Dumbbell Bench Press', '22.5', '9']]) {
    await page.getByRole('button', { name: /^Select exercise/ }).click();
    await page.getByRole('dialog').getByText(exercise, { exact: true }).click();
    await page.getByRole('button', { name: 'Max weight ' + weight + ' kg', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Daily reps ' + reps + ' reps', exact: true }).waitFor();
  }
}

async function backupScreen(page) {
  await button(page, 'History').click();
  await button(page, 'Backup & data').click();
}

try {
  browser = await chromium.launch({ channel: 'chrome' });
  const options = { viewport: { width: 375, height: 812 }, locale: 'en-US' };
  const training = await browser.newContext(options);
  training.setDefaultTimeout(10000);
  let page = await training.newPage();
  await page.goto(url);
  await button(page, 'Select Day').click();
  await button(page, 'Start Day 1 - Upper A').click();
  await logSet(page, '60', '8', 1);
  await button(page, 'Alternatives').click();
  await button(page, 'Use Dumbbell Bench Press today').click();
  await logSet(page, '22.5', '9', 2);
  await button(page, 'Log set 3').waitFor();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.close();
  await training.setOffline(true);
  page = await training.newPage();
  await page.goto(url);
  await button(page, 'Log set 3').waitFor();
  await button(page, 'Finish Workout').click();
  await button(page, 'Save workout').click();
  await button(page, 'Done').click();
  await verifyResults(page);
  await backupScreen(page);
  const downloading = page.waitForEvent('download');
  await button(page, 'Backup / Export data').click();
  const backup = await downloading;

  const fresh = await browser.newContext(options);
  fresh.setDefaultTimeout(10000);
  const restored = await fresh.newPage();
  await restored.goto(url);
  await button(restored, 'History').click();
  await restored.getByText('No workout history available.', { exact: false }).waitFor();
  await button(restored, 'Backup & data').click();
  await restored.locator('input[type=file]').setInputFiles(await backup.path());
  await Promise.all([
    restored.waitForNavigation(),
    button(restored, 'Merge into this phone').click(),
  ]);
  await verifyResults(restored);
  console.log('Passed: offline resume, split sets, history, progress and backup restore.');
} finally {
  try {
    await browser?.close();
  } finally {
    await new Promise(resolve => server.httpServer.close(resolve));
  }
}
