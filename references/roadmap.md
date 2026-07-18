# Roadmap

## Version 1

- Accept video, documents, written instructions, screenshots, and sample data.
- Generate a Playwright and ExcelJS automation project.
- Configure through validated JSON.
- Support logs, screenshots, pause, safe stop, retries, dry run, tests, and checkpoint resume.

## Later versions

### Graphical first-run setup

Add a local setup page that edits the existing JSON schema. It should provide file pickers, sheet and column discovery, validation messages, a one-record preview, and a generated configuration summary. Do not create a second configuration format.

### Word and PowerPoint adapters

Add output adapters for DOCX and PPTX with format-specific validation. Keep browser execution independent from output format.

### Visual workflow builder

Consider a higher-level UI only after several real adapters reveal stable reusable step types. Avoid designing a general RPA system before those patterns are proven.
