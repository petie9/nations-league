# Data Model

- **Team point**: Existing team identity with finite, non-negative attempts and goals. Values and eligibility remain unchanged.
- **Projected position**: Existing screen-space position with one or more team points. Exact projected equality groups teams for interaction; adjacent distinct positions remain separate. The marker is single or shared based on member count.
- **Country results**: The selected country and its home/away result state. No selection has an empty status; loading, success and error states continue to be announced.

No persisted data or API shape changes.
