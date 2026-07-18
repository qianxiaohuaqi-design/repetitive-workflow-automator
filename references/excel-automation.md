# Excel automation patterns

## Contents

- Workbook inspection
- Row identity
- Safe writing
- Locked files
- Verification

## Workbook inspection

Inspect workbook sheets, used ranges, merged cells, headers, formulas, date formats, hidden rows, and representative values before choosing mappings. Support numeric columns and Excel letters in configuration.

## Row identity

Use a stable business key when available. Normalize only differences that are known to be irrelevant, such as surrounding whitespace or Unicode width. Log duplicate and unmatched keys; do not silently guess.

## Safe writing

Never overwrite the source workbook. Copy or load it, write a temporary output file, then rename the temporary file into place. Preserve values and styles outside the configured result cells.

Save after each completed item or a small bounded group when performance requires batching. Pair workbook saves with checkpoints so recovery does not lose completed work.

## Locked files

Excel commonly locks an open workbook. Detect `EBUSY`, explain which file must be closed, preserve the checkpoint, and exit safely. Do not create a chain of ambiguously named fallback copies.

## Verification

Reopen the saved workbook after a representative run. Verify the intended sheet, row, result cell, value type, and unchanged neighboring cells. For large workbooks, consider streaming only when preserving the original workbook structure is not required.
