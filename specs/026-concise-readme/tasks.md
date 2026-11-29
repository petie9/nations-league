# Tasks: Concise README

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [readme contract](./contracts/readme.md)

## Phase 1: Setup

Existing repository and dependencies suffice; no setup changes are required.

## Phase 2: Foundational

The existing archive and package scripts provide the documented workflow.

## Phase 3: User Story 1 - Understand and run the project (P1, MVP)

**Goal**: Replace the long README with a brief summary and complete local run instructions.
**Independent Test**: Check the documented prerequisites and commands, then run the dashboard against an isolated database.

- [X] T001 [US1] Replace the lengthy feature, configuration, layout and validation material with a short summary and ordered local startup instructions in `README.md`.
- [X] T002 [US1] Verify the 40-line limit and compare the documented commands with `package.json`.
- [X] T003 [US1] Smoke-check the documented import and development servers using an isolated database and local ports as described in `specs/026-concise-readme/quickstart.md`.

## Phase 4: Polish & Cross-Cutting Concerns

No additional polish is required; application source and data remain unchanged.

## Dependencies & Execution Order

T001 precedes T002 and T003. T002 and T003 are independent after the README is written.

### Parallel Example

After T001, review `README.md` against `package.json` while separately smoke-checking the existing startup scripts.

## Implementation Strategy

Complete the single story as the MVP, verify the run steps and preserve unrelated work.
