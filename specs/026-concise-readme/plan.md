# Implementation Plan: Concise README

**Branch**: `palinew` (existing; feature identifier `026-concise-readme`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

## Summary

Replace the lengthy root README with a brief description and one complete local development workflow using the existing package scripts.

## Technical Context

**Language/Version**: Markdown; Node.js 24 and npm for the documented workflow.
**Primary Dependencies**: Existing project dependencies; none added.
**Storage**: Existing CSV archive and generated SQLite database; unchanged.
**Testing**: Verify the documented scripts against `package.json` and exercise startup with an isolated temporary database and ports.
**Target Platform**: Local web development.
**Project Type**: Web application documentation.
**Performance Goals**: Not applicable.
**Constraints**: At most 40 README lines; only summary and run instructions; no changes to application behavior.
**Scale/Scope**: Root README and this feature's workflow artifacts.

## Constitution Check

- **Code quality**: PASS — documentation-only change with existing commands.
- **Testing**: PASS — verify the documented workflow without overwriting existing data.
- **Maintainability**: PASS — concise guidance and no new dependencies.
- **Reliability**: PASS — retain required data import before startup and default configuration.
- **Post-design recheck**: PASS — no exceptions required.

## Project Structure

### Documentation

```text
README.md
specs/026-concise-readme/
  spec.md, plan.md, research.md, data-model.md, quickstart.md
  contracts/readme.md, tasks.md
```

### Source Code

No application source changes. The existing `package.json`, `frontend/vite.config.js`, and `backend/src/ingestion/seedDatabase.js` establish the documented commands.

**Structure Decision**: Edit only the root README for the requested product change; preserve all unrelated work.
