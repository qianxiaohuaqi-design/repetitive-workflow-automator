# Browser automation patterns

## Contents

- Locator priority
- Waiting and retries
- Browser state
- Safe submission
- Diagnostics

## Locator priority

Prefer, in order:

1. role and accessible name;
2. associated label or placeholder;
3. stable test ID or documented attribute;
4. stable CSS structure scoped to a named container;
5. coordinates only for a verified canvas or inaccessible control.

Avoid brittle positional selectors such as `nth-child` when a semantic locator exists. Scope repeated labels to the correct panel.

## Waiting and retries

Wait for an observable ready condition, not only a fixed sleep. A short initial delay may supplement readiness checks when the application initializes asynchronously.

Retry only transient preparation steps. Bound attempts and log every failure. Before retrying a submission, prove that the prior attempt did not complete or that the operation is idempotent.

## Browser state

Use a dedicated profile only when the task requires persistent login and the user authorizes it. Never publish profiles, cookies, tokens, downloads, or local storage. Prefer a visible browser during initial validation.

## Safe submission

Detect and stop on 401, 403, 429, access-denied pages, unexpected login screens, CAPTCHA, or destructive confirmation pages. Do not implement anti-detection or restriction-evasion behavior.

## Diagnostics

Log the item key, step name, attempt, elapsed time, URL, and error message. Capture a screenshot on failure. When practical, retain Playwright traces only for failed test runs and ensure they contain no sensitive data before sharing.
