# Research: Remove Redundant Venue Popup Button

## Selection and popup

- **Decision**: Remove the popup's "View matches" button and callback, retaining the existing marker and list selection paths.
- **Rationale**: Both marker and list selection already call the same selection routine, which opens the popup and fetches the selected stadium's history. Each shared-location marker has its own accessible button.
- **Alternatives considered**: Leaving the duplicate button creates unnecessary interaction; replacing it introduces an unrequested control.

## Layout and tests

- **Decision**: Remove the unused button style and adjust the popup row to its remaining two columns. Extend the existing venue browser tests and run them against a production build.
- **Rationale**: The popup already contains an outcome ring and details; browser tests can verify actual selection, layout, accessible behavior and asynchronous loading.
- **Alternatives considered**: A unit test alone cannot verify real popup geometry and user interactions; adding dependencies is unnecessary.
