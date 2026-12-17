import assert from 'node:assert/strict';
import { devices, webkit } from 'playwright';
import { preview } from 'vite';

const browser = await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE || undefined });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const page = await browser.newPage({
  ...devices['iPhone 13'], locale: 'en-US', viewport: { width: 402, height: 874 },
});
page.setDefaultTimeout(6000);
const button = name => page.getByRole('button', { name, exact: true });

// Desktop WebKit has no iOS keypad. Replay its two separate geometry changes
// while keeping real layout, focus, form events and nested scrolling.
async function viewportChange(type, height, offsetTop) {
  await page.evaluate(({ type, height, offsetTop }) => {
    Object.defineProperties(visualViewport, {
      height: { configurable: true, value: height },
      offsetTop: { configurable: true, value: offsetTop },
    });
    visualViewport.dispatchEvent(new Event(type));
  }, { type, height, offsetTop });
}

async function afterLayout() {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function checkEntry(id) {
  await afterLayout();
  const bounds = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const top = visualViewport.offsetTop;
    return {
      focused: document.activeElement.id,
      label: rect('.set-input-row').top - top,
      field: rect(':focus').top - top,
      submit: rect('.log-set-btn').bottom - top,
      limit: Math.min(visualViewport.height, rect('.app-nav').top - top),
    };
  });
  assert.equal(bounds.focused, id);
  assert.ok(bounds.label >= 60 && bounds.submit <= bounds.limit, JSON.stringify(bounds));
}

try {
  await page.goto(server.resolvedUrls.local[0]);
  await button('Select Day').click();
  await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const open = indexedDB.open('gymtrack-db');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const tx = db.transaction('workoutLogs', 'readwrite');
    const sets = [20, 40, 42, 42, 42].map((weight, i) => ({ weight, reps: 12 - i, rir: 3 - Math.min(3, i) }));
    tx.objectStore('workoutLogs').put({
      id: 'previous', date: new Date(), loggedExercises: [{ exerciseId: 'incline-bench-press', sets }],
    });
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await button('Start Day 3 - Upper B').tap();
  await page.locator('.last-session-set').nth(4).waitFor();
  const weight = page.locator('#weight');
  const reps = page.locator('#reps');
  await weight.fill('20');
  await reps.fill('12');
  await button('Log set 1').tap();
  await button('Log set 2').waitFor();
  await weight.fill('40');
  await page.waitForTimeout(380); // Duplicate tap guard is 350 ms.
  await button('Log set 2').tap();
  await button('Log set 3').waitFor();

  // Standalone mode reserves space for the status bar on a 402 px iPhone.
  await page.addStyleTag({ content: '.app-content.training { scroll-padding-top: 68px } .training-header { padding-top: 66px }' });
  await weight.tap();
  await viewportChange('resize', 454, 0);
  await checkEntry('weight');
  await viewportChange('scroll', 454, 382);
  await checkEntry('weight');
  await weight.evaluate(input => input.setSelectionRange(input.value.length, input.value.length));
  await page.keyboard.press('Backspace');
  await page.keyboard.type('1,5');
  await checkEntry('weight');
  await reps.tap();
  await viewportChange('resize', 440, 0);
  await checkEntry('reps');
  await page.waitForTimeout(380);
  await button('Log set 3').tap();
  await button('Log set 4').waitFor();
  await checkEntry('reps');
  assert.equal(await weight.inputValue(), '41,5');
  assert.equal(await reps.inputValue(), '12');

  // Intentional scrolling and focus changes must remain possible.
  const manual = await page.locator('.app-content').evaluate(el => {
    el.scrollTop = el.scrollHeight;
    return el.scrollTop;
  });
  await afterLayout();
  assert.equal(await page.locator('.app-content').evaluate(el => el.scrollTop), manual);

  // Some keyboards finish moving without another viewport event.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('3');
  await checkEntry('reps');
  await reps.blur();
  await viewportChange('resize', 874, 0);
  await afterLayout();
  assert.equal(await page.locator('.set-input-row input:focus').count(), 0);
  console.log('Upper B passed with previous sets, keyboard resize, viewport pan and third set.');
} finally {
  await browser.close();
  await server.close();
}
