# iPhone keyboard hides the active set field

## Problem

In the installed PWA, open Upper B and tap **Weight** before logging the third set of Incline Bench Press. The keypad opens and the field briefly appears above it. Then the form slides off the top of the screen. The user sees the logged sets and can still type, but cannot see the value they are editing.

A second symptom occurs when tapping **Log set**. The input can lose focus and the keypad can close.

## Diagnosis

Check focus and visibility separately. In the WebKit reproduction, `document.activeElement` still pointed to `#weight`. After the simulated keyboard resize, the field was visible. After a second event moved the visual viewport, the field's top edge was about 50 CSS pixels above the visible area. Moving the navigation bar out of the way made no difference.

The [set form](../../src/features/workout/components/SetInputForm.tsx) had already scrolled the inner `.app-content` container to make room for the submit button. When the viewport moved again, the old code could only increase `scrollTop`. It could never bring the input back down.

The submit button had a separate focus problem. WebKit sent `mousedown` after the app cancelled `pointerdown`. The input lost focus before the click submitted the set.

## Solution

Measure the input row and button on the next animation frame after focus, input or viewport changes. Use `visualViewport.offsetTop` and the [top safe area](../../src/features/workout/components/Training.css) for the upper boundary. The lower boundary is the higher of the keyboard and the navigation bar.

Adjust `.app-content.scrollTop` in either direction. If the full row and button cannot fit, keep the active input visible first. Leave manual scrolling alone. Calling `focus()` again would leave the original positioning error unresolved.

While Weight or Reps has focus, prevent the default action of both `pointerdown` and `mousedown` on Log set. Keep the normal form submission so a single tap logs one set.

## Regression checks

1. Run `npm run build` and `node scripts/set-keyboard-acceptance.mjs`. The [WebKit test](../../scripts/set-keyboard-acceptance.mjs) simulates a resize followed by a pan. It checks the visible bounds and the active field, then tests manual scrolling.
2. Run the [installed iPhone test](../testing.md#automated-iphone-workout). With five previous sets and two sets logged today, tap Weight and wait two seconds before typing. Check that the labels, both values and Log set 3 remain visible.
3. Change 40 to 41.5 kg and tap Log set 3. The keypad should stay open, Weight should retain focus and the button should read Log set 4. Repeat the visibility check on Lower B with the rest timer running.

On 17 December 2026 the corrected build passed the WebKit replay and the installed PWA test on an iPhone 17 Pro simulator running iOS 26.1. The original phone recording shows the symptom. The viewport measurements come from the replay.
