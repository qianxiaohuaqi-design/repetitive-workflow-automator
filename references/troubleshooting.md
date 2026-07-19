# Troubleshooting patterns

Use this guide after collecting the current URL, step name, item key, elapsed time, error text, and a failure screenshot. Classify the failure before changing code. Preserve the workbook and checkpoint while diagnosing.

## Page looks open but the first control is unavailable

- **Likely cause:** the shell rendered before asynchronous components, permissions, or data finished loading.
- **Check:** wait for the exact required control to become visible and enabled; inspect browser console or responses when available.
- **Remedy:** combine an observable ready condition with a configurable initial delay. A reasonable prototype default is 10 seconds, followed by three preparation retries 5 seconds apart. Tune from measured behavior.
- **Stop:** after the bounded attempts, capture the page state and exit instead of clicking blindly or retrying forever.

## Dropdown, modal, or option cannot be found

- **Likely cause:** the parent control never opened, the option list loaded late, the locator is positional, or the UI changed.
- **Check:** verify the parent is open, scope the option to the visible panel, and inspect accessible names and stable attributes.
- **Remedy:** retry only the safe preparation action; replace `nth-child` or coordinates with role, label, text, test ID, or stable attributes. Keep a narrow fallback only when both states are verified.
- **Stop:** do not select an approximate option when multiple matches are possible.

## Result area times out

- **Likely cause:** the request is still processing, submission did not occur, the result selector changed, or the response failed.
- **Check:** inspect network status, loading indicators, URL, result container, and whether the previous submission completed.
- **Remedy:** wait on a concrete success or failure condition. Retry a submission only when it is idempotent or the prior attempt is proven not to have completed.
- **Stop:** treat an ambiguous submission as fatal and preserve evidence to avoid duplicate external actions.

## Batch appears frozen

- **Likely cause:** the program is intentionally waiting, a locator is using a long timeout, the website stalled, or the browser closed.
- **Check:** emit heartbeat logs with the current phase, attempt number, elapsed time, and next timeout. Distinguish `preparing`, `waiting`, `querying`, `saving`, and `paused`.
- **Remedy:** add bounded step timeouts and failure screenshots. Detect a closed page or context explicitly instead of waiting for an unrelated locator.

## Workbook is busy or locked (`EBUSY`)

- **Likely cause:** Excel, a previewer, sync client, or another process has the output file open.
- **Check:** identify the exact locked path and confirm whether the workbook is open.
- **Remedy:** save the checkpoint, ask the user to close the file, and exit safely. Resume after the lock is released.
- **Stop:** do not create chains of fallback copies with ambiguous names and do not overwrite the source workbook.

## Output workbook is missing or unchanged

- **Likely cause:** the program wrote to another path, opened the original instead of the latest output, lacked directory permission, skipped rows unexpectedly, or failed before atomic rename.
- **Check:** log the absolute input, temporary, and final paths; reopen the final workbook and verify the intended sheet, row, cell, and value type.
- **Remedy:** use one configured output directory, an explicit filename, atomic replacement, and checkpoint reconciliation. Surface permission errors directly.

## Restart repeats work or skips the wrong rows

- **Likely cause:** completion was inferred from an unrelated nonblank cell, input identity changed, or checkpoint and workbook diverged.
- **Check:** compare the hashed item keys, input file identity, and configured result cells against the checkpoint.
- **Remedy:** include input file identity in hashed checkpoint keys, reconcile saved results into the output workbook, skip only verified completed items, and resume from the first incomplete item. If the input workbook changed, start a new state file instead of reusing uncertain results.

## Logs, checkpoints, or screenshots expose business data

- **Likely cause:** raw record values were used as identifiers, result values were logged, or a failure screenshot captured a private page.
- **Check:** inspect `logs/`, `.automation-state/`, screenshots, configuration paths, and output files before sharing or publishing a generated project.
- **Remedy:** use hashed record identifiers in logs and checkpoint keys, omit result values from routine events, keep runtime artifacts ignored by Git, and delete them when their retention is no longer required.
- **Stop:** do not publish an artifact until credentials, personal data, private paths, and production records have been removed.

## Website cannot be reached

- **Likely cause:** general connectivity, DNS, proxy routing, authentication, site outage, or an access response such as 401, 403, or 429.
- **Check:** compare browser and direct network behavior, record the status code, and distinguish transport failure from an application error.
- **Remedy:** correct legitimate network or proxy configuration and retry a read-only readiness check. Do not label every failure as an IP block.
- **Stop:** do not bypass access controls, CAPTCHA, rate limits, or organizational network policy.

## Records map to the wrong workbook rows

- **Likely cause:** reliance on folder order or row numbers, weak name normalization, duplicate names, or mismatched identifiers.
- **Check:** build and report a mapping table using a stable identifier plus business name where available. List duplicates, unmatched records, and normalized values.
- **Remedy:** normalize only known irrelevant differences such as surrounding whitespace or Unicode width; require confirmation for ambiguous matches.

## User pauses or closes the run

- **Likely cause:** an intentional speed/configuration change or emergency stop.
- **Check:** distinguish pause, safe stop, process termination, and browser closure.
- **Remedy:** finish only the current safe atomic step, save workbook and checkpoint, then pause or exit. On restart, verify the last completed item before continuing.

## Learning rule

After resolving a recurring failure, retain only the generalized symptom, confirmed cause, diagnostic evidence, bounded remedy, and stop condition. Do not retain private paths, credentials, production data, screenshots, chat chronology, or failed experiments in a reusable skill.
