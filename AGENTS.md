# GymTrack coding guide

## Workflow for every change

1. **Check the documentation first.** Start at the [wiki index](wiki/index.md) and read the pages for the affected feature before searching the code. Compare the documented behavior with the source, tests and configuration. Identify any discrepancy before deciding what to change.
2. **Document the intended result before coding.** By default, write down the current behavior, the intended change and a check that shows it works. Include the effect on existing installations when saved data changes. Use an existing proposal under `docs/` or add a short note there. A small fix can take one sentence. If the documentation already specifies the expected behavior and the check, reuse it.
3. **Implement and test.** Change the code, add or update regression tests and run the acceptance check from step 2. Use the [test guide](wiki/testing.md) to select additional checks. For documentation-only edits, check the claims against the source, verify the links and run `npm test -- wikiIndex.contract`.
4. **Reconcile the documentation with the result.** Update the relevant wiki pages to describe what the code does. Remove temporary proposal text. Keep unimplemented work in `docs/`. Check the README and changelog for user-visible changes. Report the documents reviewed or changed, the tests run and any checks still open.

Example acceptance check for Lower B. Log one Hack Squat set, switch to Goblet Squat and verify that the counter stays at 4/6. Log set 2 and save the workout. History must show one set under each exercise.

## Checks by change

- **Built-in programs.** Before editing a template, follow [Changing a built-in template](wiki/storage.md#changing-a-built-in-template). Capture the previous default and test the upgrade with both unchanged and edited days.
- **Movement guides.** Start with the [3D guide](tools/motion3d/README.md) and [text and SVG instructions](tools/motion/README.md). Match the exercise ID, equipment and contact points. Regenerate thumbnails and fallback diagrams, check the rendered movement from multiple angles and run the [offline checks](wiki/testing.md#3d-guides). Keep the text fallback for custom exercises.
- **Mobile layout or set entry.** Run the [installed iPhone check](wiki/testing.md#automated-iphone-workout) for the software keyboard.
- **PWA or stored data.** Check [upgrades](wiki/testing.md#upgrade-from-the-previous-release) and offline recovery.

## Wiki maintenance

When behavior, structure or a design decision changes, link the relevant source files from the wiki. Use relative Markdown links for files and cross-references so GitHub renders them. Add each new topic page to the matching section of the [index](wiki/index.md) with a one-line description. Append a heading in the form `## [YYYY-MM-DD] ingest|fix|lint | short title` to the [log](wiki/log.md).

Move superseded plans to `docs/archive/`, repair their links and add an entry in the [archive index](docs/archive/README.md) pointing to the current wiki page. Keep unfinished proposals separate from verified behavior.
