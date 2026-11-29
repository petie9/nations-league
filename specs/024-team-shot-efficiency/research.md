# Research: Team Shot Efficiency

## Existing chart

- **Decision**: Add conversion to existing detail strings used for both visual details and accessible point labels, with a visible formula in the panel.
- **Rationale**: Both interaction paths already share the same team-specific source; this preserves nearby/shared and keyboard behavior without another chart or request.
- **Alternatives considered**: A separate ranking or changing an axis would add UI complexity or remove the requested existing comparison.

## Calculation

- **Decision**: Use goals divided by all attempts, as a percentage to one decimal; zero attempts are unavailable and ratios above 100% remain visible.
- **Rationale**: A percentage is easy to compare, and the existing snapshot can include inconsistent totals.
- **Alternatives considered**: Shots on target or per-match figures require different data; forcing zero or capping the result misrepresents the source.

## Verification

- **Decision**: Test formatting and edge cases in the existing unit suite and test desktop/mobile interaction with the existing browser fixture.
- **Rationale**: These cover behavior and the established accessibility and chart regressions without new tooling.
- **Alternatives considered**: Manual-only verification does not prevent regressions.
