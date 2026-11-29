# Data Model: Venue Journey Display and Consistency

This feature does not introduce stored data or change the REST response. The existing completed-match journey remains the authoritative read model.

## Existing journey

- **Selected team**: The national team whose completed home and away matches define the journey.
- **Journey block**: One ordered completed match or a set of same-date matches whose order cannot be established. Existing service rules determine ordering.
- **Journey stop**: A match and its venue, date, and available location, carried by a journey block.
- **Journey leg**: An existing service entry that relates two adjacent ordered blocks, or explicitly describes an unavailable transition. It carries a status, optional distance, and optional reason.

No backend entity, field, database relationship, or persistence rule changes for this feature.

## Presentation invariants

- The map overlay uses the journey's stops and geographic coordinates but displays no stop ordinal or `?` order label.
- Map positions remain approximate host-city coordinates. Stops at the same coordinates remain at the same geographic point; the map must not offset them to imply a real separation.
- Journey Details does not render a separate ordered stop list.
- The From-To table is built from the existing leg sequence and keeps each leg in order, including repeated visits to the same stadium.
- A known leg between identical coordinates has distance `0.0 km`; it is valid data, not a missing value.
- An unavailable leg remains visible with its existing unavailable reason and is not shown as zero or bridged.
- Journey completeness, total, selected-leg behavior, team-selection lifecycle, and venue-history state retain their existing meanings.

## Supplied reference journeys

### Ukraine

| Date | Venue | Match |
| --- | --- | ---: |
| 2026-09-25 | Puskás Aréna, Budapest | 2048012 |
| 2026-09-28 | Boris Paichadze National Stadium, Tbilisi | 2047991 |
| 2026-10-02 | Štadión Antona Malatinského, Trnava | 2047959 |
| 2026-10-05 | Štadión Antona Malatinského, Trnava | 2047932 |

Expected leg distances from the current local journey service: `2128.9 km`, `2250.4 km`, `0.0 km`. The final zero-distance leg is present because the last two stops have identical coordinates.

### Hungary

| Date | Venue | Match |
| --- | --- | ---: |
| 2026-09-25 | Puskás Aréna, Budapest | 2048012 |
| 2026-09-28 | Clearer Twist National Stadium at Windsor Park, Belfast | 2047986 |
| 2026-10-02 | Puskás Aréna, Budapest | 2047962 |
| 2026-10-05 | Štadión Antona Malatinského, Trnava | 2047932 |

Expected leg distances: `1902.4 km`, `1902.4 km`, `145.9 km`.
