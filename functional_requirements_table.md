# Functional Requirements Specification

## FR1: Seat Availability Management
| Attribute | Description |
|-----------|-------------|
| **Requirement** | The system must track and display seat status as Available, Booked, or Broken |
| **Priority** | Must Have |
| **Rationale** | Broken seats must be excluded from normal allocation; maintenance tracking is essential for operations |
| **Implementation** | `SeatStatus` enum with AVAILABLE, BOOKED, BROKEN values |

## FR2: Gap Prevention
| Attribute | Description |
|-----------|-------------|
| **Requirement** | The algorithm must prevent creating isolated single seats between two booked seats |
| **Priority** | Must Have |
| **Rationale** | Single gaps (BOOKED-AVAILABLE-BOOKED) are commercially unsellable and reduce aircraft capacity |
| **Implementation** | `calculateGapAwareScore()` with -3 penalty for gap-creating bookings |

## FR3: Group Cohesion (Small Groups)
| Attribute | Description |
|-----------|-------------|
| **Requirement** | Groups of 2-3 passengers must sit on one side of the aisle only (ABC or DEF) |
| **Priority** | Must Have |
| **Rationale** | Small groups (families/couples) expect to sit together without strangers between them |
| **Implementation** | `enforceAisleConstraint = true` for groups ≤3 in `findConsecutiveSeats()` |

## FR4: Group Cohesion (Large Groups)
| Attribute | Description |
|-----------|-------------|
| **Requirement** | Groups of 4+ passengers may span the aisle (e.g., B-C-D-E) |
| **Priority** | Must Have |
| **Rationale** | Larger parties accept aisle separation; accommodating >3 together requires aisle span |
| **Implementation** | `enforceAisleConstraint = false` for groups >3 |

## FR5: Group Size Limits
| Attribute | Description |
|-----------|-------------|
| **Requirement** | System must handle groups of 2-7 passengers; groups >6 may split across rows |
| **Priority** | Must Have |
| **Rationale** | Crew resource management; very large bookings are operationally complex |
| **Implementation** | Validation in `assignGroup()` throws error if size <2 or >7 |

## FR6: Senior Passenger Handling
| Attribute | Description |
|-----------|-------------|
| **Requirement** | Passengers aged 60+ bypass gap constraints; manual booking limited to Economy, Extra-Legroom, or No-Children sections |
| **Priority** | Must Have |
| **Rationale** | Accessibility requirements; seniors get priority but have budget/seat-type constraints |
| **Implementation** | `isVIP` flag bypasses gap constraint; `canSitIn()` validates seat types |

## FR7: VIP Privilege
| Attribute | Description |
|-----------|-------------|
| **Requirement** | VIP passengers bypass gap constraints and receive priority seat selection |
| **Priority** | Should Have |
| **Rationale** | Premium service differentiation for high-value customers |
| **Implementation** | `isVIP` parameter in `assignSeatRespectingGaps()` |

## FR8: Admin Override
| Attribute | Description |
|-----------|-------------|
| **Requirement** | Administrators can book any seat including broken ones; override all constraints |
| **Priority** | Must Have |
| **Rationale** | Exception handling for operational emergencies |
| **Implementation** | `adminBookAnySeat()` and `adminBookGroupAny()` methods |

## FR9: Seat Type Preference
| Attribute | Description |
|-----------|-------------|
| **Requirement** | Passengers may specify Business, Economy, Extra-Legroom, or No-Children sections |
| **Priority** | Should Have |
| **Rationale** | Customer preference accommodation; premium upsell opportunities |
| **Implementation** | `preferredSeatType` parameter in booking methods |

## FR10: Capacity Monitoring
| Attribute | Description |
|-----------|-------------|
| **Requirement** | System must track and display booking percentage; apply discounts at 70%+ capacity |
| **Priority** | Should Have |
| **Rationale** | Revenue management; dynamic pricing triggers |
| **Implementation** | `isSeventyPercentFull()` method; UI discount display |

---

## Non-Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR1 | **Performance**: Seat allocation must complete within 500ms for 200-seat aircraft | Must Have |
| NFR2 | **Usability**: Interface must display seating grid clearly with color-coded status | Must Have |
| NFR3 | **Maintainability**: Algorithm logic must be modular and well-documented | Should Have |
| NFR4 | **Scalability**: System should support aircraft configurations up to 300 seats | Could Have |
| NFR5 | **Reliability**: No seat double-bookings allowed; transactional integrity | Must Have |
