---

description: "Implementation tasks for venue journey display and consistency"
---

# Tasks: Venue Journey Display and Consistency

**Input**: Design documents from `specs/007-venue-journey-display/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [UI contract](./contracts/venue-journey-ui.md)

**Tests**: Add focused regressions for the changed map/details presentation and supplied journey examples. The checked-in API already returns the final Ukraine 0.0 km leg and the Hungary values; do not change its semantics or add unrelated database, image-import, or thumbnail functionality.

**Organization**: Tasks are grouped by user story. Setup and foundational work are unnecessary because this feature extends the existing application and journey API.

## Phase 1: Setup

**Purpose**: No project initialization is needed. The existing Node.js/Vite/Express/SQLite project, dependencies, and test commands are already configured.

No tasks.

---

## Phase 2: Foundational

**Purpose**: No blocking infrastructure changes are needed. The existing team-travel response, frontend journey model, and Venues lifecycle are reused.

No tasks. In particular, this feature does not require a database schema, image metadata, thumbnails, or API endpoint changes.

---

## Phase 3: User Story 1 - Read a clear journey map and its details (Priority: P1) 🎯 MVP

**Goal**: Remove journey-stop order numbers from the map and remove the duplicate ordered stop list while keeping Journey Details' From-To table and leg controls.

**Independent Test**: Select a team with multiple journey stops. Verify that journey markers have no ordinal or `?` label, no separate ordered stop list appears, and the From-To table and leg controls remain usable.

### Tests for User Story 1

- [X] T001 [P] [US1] Extend `frontend/tests/performance/venueTravelBrowser.mjs` to assert journey markers show no stop-order numerals or `?`, `.travel-stops` is absent, and the From-To table and leg-selection controls remain visible and usable.

### Implementation for User Story 1

- [X] T002 [US1] Remove creation and insertion of the ordered stop list in `renderTeamTravel` in `frontend/src/components/teamTravel.js`, preserving the summary, estimate note, leg controls, and table generated from `model.legs`.
- [X] T003 [P] [US1] Replace ordinal and unknown-order marker text with a consistent unnumbered journey-stop marker in `frontend/src/views/venues.js`, preserving located stops, known-leg rendering, and the dedicated travel layer.
- [X] T004 [US1] Update `.journey-stop` styling in `frontend/src/styles/main.css` so the unnumbered map marker remains visible and distinguishable from the journey-leg lines without adding text labels.
- [X] T005 [US1] Run the User Story 1 browser regression in `frontend/tests/performance/venueTravelBrowser.mjs` and confirm its marker, list-removal, table, leg-selection, and selection-clearing assertions pass.

**Checkpoint**: The map has no numbered journey-stop markers, the duplicate stop list is gone, and the From-To table remains usable.

---

## Phase 4: User Story 2 - See every stop and leg in a consistent journey (Priority: P1)

**Goal**: Preserve all service-provided legs and verify that the final repeated Trnava visit remains represented by a final 0.0 km From-To row; verify Hungary's displayed distances against the supplied route.

**Independent Test**: Check the Ukraine and Hungary journey fixtures through the service, API, view model, and Venues browser view. Ukraine must retain four stops and three legs, the last at 0.0 km; Hungary's three distances must be 1902.4 km, 1902.4 km, and 145.9 km.

### Tests for User Story 2

- [X] T006 [P] [US2] Add a regression to `backend/tests/unit/teamTravelService.test.js` with four chronologically ordered matches whose final two venues share coordinates; assert all four blocks remain and the final leg is known, connects blocks 2 to 3, and has `distanceKm: 0`.
- [X] T007 [P] [US2] Extend `backend/tests/integration/teamTravel.test.js` with an in-memory API case for four completed matches ending at the same venue; assert the response includes all four blocks, three adjacent legs, and the final serialized 0 km leg.
- [X] T008 [P] [US2] Extend `frontend/tests/team-travel.test.js` to verify `createTravelModel` retains all four stops and all three leg labels, including the final `0.0 km` leg and the supplied Hungary leg distances.
- [X] T009 [P] [US2] Extend `frontend/tests/performance/venueTravelBrowser.mjs` with Ukraine and Hungary route assertions: the final Trnava From-To row shows `0.0 km`, and Hungary's table shows `1902.4 km`, `1902.4 km`, and `145.9 km` in order.

**Implementation note**: Local database and service inspection already confirms that the API includes the final Ukraine leg and that Hungary's values match the request. Avoid changing backend calculation, schema, or API response unless one of these regression tests demonstrates a real defect.

**Checkpoint**: The map and details remain consistent with the journey response, including the co-located final Trnava visit and the Hungary distances.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Update the existing user-facing description and complete regression validation.

- [X] T010 [P] Update the Venues travel description in `README.md` to remove the claim that the map shows numbered stops and describe the retained From-To details.
- [X] T011 Run the focused commands in `specs/007-venue-journey-display/quickstart.md` and record whether backend unit/API tests, frontend model tests, the journey browser test, and production build pass.
- [X] T012 Run the `npm test` and `npm run test:performance` scripts defined in `package.json` from the repository root; resolve regressions caused by this feature and confirm existing map, travel, and navigation checks remain green.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks; the existing project setup is reused.
- **Foundational (Phase 2)**: No tasks; the existing team-travel read model and UI state are ready.
- **User Story 1 (Phase 3)**: Starts with T001. T002 and T003 can proceed in parallel after T001; T004 follows T003; T005 follows T002-T004.
- **User Story 2 (Phase 4)**: Follows the User Story 1 UI checkpoint so the end-to-end checks validate the final presentation. T006-T009 use different test files (except T009's browser file, which is not edited concurrently with T001) and can proceed in parallel.
- **Polish (Phase 5)**: T010 can proceed after the UI changes. T011 and T012 follow completion of the implementation and relevant story checks; T012 is the final repository-wide validation.

### User Story Dependencies

- **User Story 1 (P1)**: Independent MVP; it changes only the journey map/detail presentation and preserves the existing data contract.
- **User Story 2 (P1)**: Depends on the final UI from User Story 1 for browser-level verification. No backend implementation is planned unless a new regression test proves the existing journey response is incorrect.

### Parallel Opportunities

- After T001, implement T002 and T003 in parallel because they edit different frontend files; complete T004 after T003.
- In User Story 2, T006, T007, and T008 can run in parallel because they edit separate backend unit, backend integration, and frontend model test files. T009 can run alongside them after User Story 1 because its browser file is no longer being edited by T001.
- T010's README update can run in parallel with final validation once the visible behavior is settled.

## Parallel Examples

### User Story 1

```text
First add T001 in frontend/tests/performance/venueTravelBrowser.mjs.
Then run T002 in frontend/src/components/teamTravel.js and T003 in frontend/src/views/venues.js in parallel.
After T003, apply T004 in frontend/src/styles/main.css; then run T005.
```

### User Story 2

```text
After User Story 1, run T006 in backend/tests/unit/teamTravelService.test.js,
T007 in backend/tests/integration/teamTravel.test.js, and
T008 in frontend/tests/team-travel.test.js in parallel.
Then add/run T009 in frontend/tests/performance/venueTravelBrowser.mjs.
```

## Implementation Strategy

### MVP First

1. Add T001 and confirm it detects the current numbered-marker and redundant-list behavior.
2. Complete T002-T004, then run T005 to independently validate the simplified map and details.
3. Use User Story 1 as the MVP; do not alter the already-correct journey API or distance calculations.

### Incremental Delivery

1. Deliver the presentation cleanup as User Story 1 and verify it independently.
2. Add the Ukraine/Hungary regression coverage in User Story 2 and correct backend or frontend data handling only if a test proves a mismatch.
3. Update README and run targeted plus full regression checks.

## Notes

- `[P]` marks tasks that edit different files and can proceed in parallel after their listed prerequisites.
- `[US1]` and `[US2]` identify the specification story covered by each story-phase task.
- No database schema, album, image import, EXIF, thumbnail, or separate REST API tasks are included because they are unrelated to this feature's specification and plan.
