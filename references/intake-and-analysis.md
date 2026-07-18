# Intake and workflow analysis

## Contents

- Evidence to collect
- Workflow specification
- Demonstration analysis
- Questions and assumptions

## Evidence to collect

Use any combination of:

- screen recording or narrated video;
- written procedure, assignment document, email, or chat instructions;
- screenshots of important states and errors;
- sample Excel/CSV files, folders, ZIP files, Word files, or expected outputs;
- target URL and a description of login requirements;
- one known-correct completed example.

Do not require a video when documents or written steps are sufficient. Do not require a document when a clear recording and sample data are sufficient.

## Workflow specification

Create `workflow-spec.json` from `assets/automation-template/workflow-spec.example.json`. Record:

1. purpose and completion condition;
2. inputs, outputs, and files that must remain unchanged;
3. ordered actions and page-ready conditions;
4. record identity and workbook row mapping;
5. repeated unit of work;
6. transitions between records or groups;
7. expected values and validation rules;
8. recoverable and non-recoverable failures;
9. side effects, confirmations, and authorization boundaries;
10. open questions and assumptions.

## Demonstration analysis

For video, sample representative frames around every state transition. Note what changed after each click or entry. Separate visible behavior from inferred behavior.

For documents and written instructions, extract verbs, inputs, conditions, outputs, exceptions, and acceptance criteria. Reconcile conflicts by preferring the user's latest explicit instruction and verified live behavior.

For screenshots, identify stable labels and structural anchors, but verify them in the live DOM before using them as selectors.

## Questions and assumptions

Ask when the answer changes data mapping, authorization, side effects, or success criteria. Otherwise proceed with a stated assumption and a one-record prototype. Never infer credentials, account permissions, or permission to bypass a site restriction.
