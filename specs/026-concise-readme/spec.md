# Feature Specification: Concise README

**Feature Branch**: `palinew` (existing)

**Created**: 2026-11-29

**Status**: Draft

**Input**: Keep only a short project summary and instructions for running the project in README.md.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand and run the project (Priority: P1)

A reader quickly understands the purpose of the project and finds the complete minimum steps to launch it locally.

**Why this priority**: The current README is long, while the reader needs a concise overview and startup instructions.

**Independent Test**: Read the README and follow its prerequisites, installation, data preparation and startup steps using the existing project.

**Acceptance Scenarios**:

1. **Given** a reader opens the README, **When** they read the introduction, **Then** they find a brief summary of the dashboard and its data.
2. **Given** the documented prerequisites are met, **When** the reader follows the run instructions in order, **Then** they can prepare the data, start the application and find the browser address.
3. **Given** the reader scans the README, **When** looking for startup guidance, **Then** they encounter no unrelated feature-by-feature descriptions, implementation reference or testing guide.

### Edge Cases

- The local database is initially absent and must be prepared from the existing archive before the application starts.
- Startup instructions distinguish commands that must run in separate terminals.
- Default configuration is sufficient; avoid unnecessary setup steps or changes to existing user data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The root README MUST contain a concise summary of the application's purpose and data.
- **FR-002**: The README MUST specify the required runtime, dependency installation, initial data import, startup commands and how to open the application.
- **FR-003**: The README MUST distinguish separate terminal sessions when required and use the project's actual commands.
- **FR-004**: The README MUST contain only the short summary and information needed to run the application; detailed feature, configuration, layout and validation sections MUST be removed.
- **FR-005**: The change MUST NOT alter application code, data, dependencies or runtime behavior.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The README is no more than 40 lines and contains no sections unrelated to a brief overview or running the application.
- **SC-002**: All documented run commands correspond to existing project commands and their prescribed order prepares data before startup.
- **SC-003**: Following the startup steps with the documented prerequisites makes the dashboard and its local data available.

## Assumptions

- Retain the README's existing English language.
- Document one straightforward local development workflow rather than every configuration or deployment option.
- The repository includes its source CSV archive; the default configuration needs no copied environment file.
