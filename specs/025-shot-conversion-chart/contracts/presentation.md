# Presentation Contract: Shot Conversion Chart

- The existing goals-and-attempts panel displays the scatter and a named conversion bar chart side by side at a wide desktop viewport, stacking at 390px.
- A visible explanation defines conversion as goals divided by total attempts as a percentage.
- Every eligible positive-attempt team has a readable name, one-decimal percentage and proportionally sized bar. Rows are ordered by displayed percentage descending, then name and ID.
- Zero-attempt teams are named as unavailable; all-zero numeric rates and all-unavailable cases have clear, non-misleading output.
- The list and all its values are accessible to keyboard, touch and assistive technology; long names and large values do not cause page-level horizontal overflow.
- Both diagrams use the existing snapshot and loading, empty, error, exclusion, navigation and stale-response behavior.
