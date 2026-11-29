# Research: Scatter Plot Clarity and Layout

## Shared markers

- **Decision**: Draw one circle at each existing projected position. Use a distinct fill plus a larger, contrasting outline for shared positions, and add a text legend; preserve each team's exact values in the existing interaction target.
- **Rationale**: Multiple circles at the same coordinate obscure each other. A size/outline distinction and textual explanation do not depend on color.
- **Alternatives considered**: Numeric labels conflict with the request; jitter changes data coordinates; grouping nearby but distinct positions loses their identity.

## Placement and result status

- **Decision**: Move the existing scatter panel to the end of Overview; clear the no-country result status and remove only the specified introduction.
- **Rationale**: Existing asynchronous loading, selection, and error lifecycles can remain unchanged.
- **Alternatives considered**: Recreating the plot or hiding the entire status would risk stale content or suppress errors.
