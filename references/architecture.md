# Architecture

## Contents

- Project layers
- Adapter contract
- Configuration boundary
- Resume model
- Extension points

## Project layers

The template separates reusable infrastructure from task-specific behavior:

```text
run.mjs
  -> core/config.mjs
  -> core/workbook.mjs
  -> core/checkpoint.mjs
  -> core/logger.mjs
  -> core/runtime.mjs
  -> site-adapter.mjs
```

Keep `site-adapter.mjs` small. Do not copy selectors or business rules into the core.

## Adapter contract

Export an object with:

- `prepare(context)`: open the site and establish page-ready state once;
- `execute(context)`: process one work item and return a JSON-serializable result;
- `reset(context)`: optional cleanup before the next item;
- `isFatal(error)`: classify failures that must stop the batch.

The context contains `page`, `item`, `config`, `log`, `retry`, `paced`, and `screenshot`.

## Configuration boundary

Put paths, sheet/column mappings, ranges, delays, retry counts, output location, browser choice, and dry-run behavior in `config.json`. Put selectors and page semantics in the adapter because they require code review and tests.

The future graphical setup page must only validate and write this same configuration schema.

## Resume model

Use a stable item key based on source identity, sheet, row, input values, and relevant file identity. Save the result to the checkpoint before or together with the workbook update. On restart, reconcile checkpoint results into the output workbook and skip completed items.

Never treat a row as completed solely because an unrelated cell contains data. Validate the configured result cell or checkpoint entry.

## Extension points

Add output adapters for Word or PowerPoint later without changing the browser adapter. Add document-specific configuration and validation separately from the workbook adapter.
