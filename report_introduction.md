# 1. Introduction

## 1.1 Project Purpose

This project addresses the **Advanced Topics in Software Engineering (A3)** assessment requirement to apply a plan-driven software development methodology to a real-world constraint satisfaction problem. The selected domain is **automated flight seat allocation**, a critical operational challenge in the aviation industry that demands rigorous analysis, systematic design, and algorithmic precision.

The primary objective is to design and prototype a seating algorithm system that demonstrates:

- **Systematic Requirements Engineering**: Capturing functional requirements (booking workflows) and non-functional requirements (performance, usability, maintainability)
- **Rigorous Design Documentation**: producing UML artifacts (use cases, activity diagrams, sequence diagrams, class diagrams) that model the system architecture
- **Constraint Satisfaction Implementation**: Developing an algorithm that resolves competing business rules (passenger preferences, revenue optimisation, operational constraints)
- **Prototype Validation**: Building a working React + TypeScript application that demonstrates the algorithm under realistic scenarios
- **Plan-Driven Methodology Application**: Following a structured development lifecycle (V-Model) with distinct phases: requirements → design → implementation → verification

The project moves beyond theoretical algorithm study to demonstrate how software engineering principles—requirements traceability, design patterns, and systematic testing—are applied to solve industry-relevant problems.

## 1.2 Selected Business Context

### 1.2.1 Industry Domain: Commercial Aviation

Airline seat allocation presents an ideal case study for constraint satisfaction algorithms due to its inherent complexity:

- **Revenue Impact**: Seat utilisation directly affects profitability; a 1% improvement in load factor can generate millions in annual revenue for major carriers
- **Customer Satisfaction**: Group separation and poor seat assignments are primary drivers of passenger complaints
- **Operational Constraints**: Aircraft have fixed seating geometries (ABC-DEF configuration), multiple service classes, and safety regulations
- **Dynamic Pricing**: Seat values vary by type (Business $500, Extra-Legroom $150, Economy $100) requiring intelligent allocation to maximise yield

This context demands a solution that balances business optimisation (revenue, efficiency) with customer satisfaction (preferences, group cohesion).

### 1.2.2 Fundamental Requirements

The seating algorithm must satisfy the following constraint hierarchy derived from airline operational requirements:

| ID | Constraint Category | Requirement | Business Rationale |
|----|---------------------|-------------|-------------------|
| FR1 | **Seat Availability** | System must distinguish Available, Booked, and Broken seats | Operational reality; broken seats must be tracked but excluded from normal allocation |
| FR2 | **Gap Prevention** | Algorithm must prevent creating isolated single seats (BOOKED-AVAILABLE-BOOKED pattern) | Single gaps are commercially unsellable; reduces aircraft capacity |
| FR3 | **Group Cohesion (Small)** | Groups of 2-3 must occupy seats on one side of the aisle only (ABC or DEF) | Families/couples expect to sit together without strangers between them |
| FR4 | **Group Cohesion (Large)** | Groups of 4+ may span the aisle (e.g., B-C-D-E) | Larger parties accept aisle separation; accommodating >3 together requires aisle span |
| FR5 | **Group Size Limits** | System must handle groups of 2-7 passengers; groups >6 may split across rows | Crew resource management; very large parties booking together is operationally complex |
| FR6 | **Senior Passenger Handling** | Passengers aged 60+ bypass gap constraints; manual booking limited to ECONOMY/EXTRA_LEGROOM/NO_CHILDREN | Accessibility requirements; seniors get priority but budget constraints |
| FR7 | **VIP Privilege** | VIP passengers bypass gap constraints and get priority seat selection | Premium service differentiation; high-value customers |
| FR8 | **Admin Override** | Administrators can book any seat including broken ones; override all constraints | Exception handling; operational emergencies |
| FR9 | ** Seat Type Preference** | Passengers may specify Business, Economy, Extra-Legroom, or No-Children sections | Customer preference accommodation; premium upsell opportunities |
| FR10 | **Capacity Monitoring** | System must track and display booking percentage; apply discounts at 70%+ capacity | Revenue management; dynamic pricing triggers |

### 1.2.3 Algorithm Design

The implemented solution uses a **scoring-based greedy algorithm** with constraint validation:

**Scoring Formula:**
```
Seat Score = Base Preference + Type Bonus + Gap Penalty

Where:
- Window Seat: +10 points
- Aisle Seat: +8 points
- Middle Seat: +2 points
- Business Class Bonus: +5 points
- Extra-Legroom Bonus: +3 points
- Single Gap Penalty: -3 points (unless VIP/Senior/Admin)
```

**Algorithm Flow:**
1. Retrieve all available seats from Flight data model
2. Filter by passenger eligibility (age-based restrictions for manual senior bookings)
3. Apply seat type preference filter if specified
4. Calculate gap-aware score for each seat
5. Sort seats by score (descending)
6. Select highest-scoring valid seat
7. Verify group cohesion requirements (consecutive seats, aisle constraints)
8. Book seats and update flight capacity

### 1.2.4 Development Methodology: V-Model

This project follows the **V-Model** (Verification and Validation Model), a plan-driven approach appropriate for safety-critical and business-critical systems where requirements must be traceable through to testing:

```
Requirements Specification
        |
        ↓
System Design → Verification against requirements
        |
        ↓
Architectural Design → Integration testing
        |
        ↓
Module Design → Unit testing
        |
        ↓
  Coding
```

**V-Model Phase Alignment:**
- **Requirements Phase**: Functional requirements (FR1-FR10) and non-functional requirements (performance, usability) documented
- **System Design**: Activity diagrams and use cases model system behaviour
- **Architectural Design**: Class diagrams define domain model and component relationships
- **Module Design**: Sequence diagrams specify object interactions for booking scenarios
- **Implementation**: React/TypeScript prototype
- **Verification**: Video demonstration validates requirements satisfaction

This structured approach ensures each requirement (e.g., FR2 Gap Prevention) has corresponding design artifacts (activity diagram decision nodes) and implementation evidence (SeatingEngine.validateNoSingleGaps()).

### 1.2.5 Technology Stack

The prototype implementation utilises:

- **TypeScript**: Type-safe implementation of domain models (Seat, Passenger, Flight interfaces) ensuring compile-time verification of business rules
- **React**: Component-based UI (FlightGrid, SeatComponent) demonstrating separation of concerns
- **Custom Algorithms**: SeatingEngine class encapsulating allocation logic, scoring calculations, and constraint validation
- **UML Diagrams**: Visual design documentation produced using PlantUML notation

## 1.3 Report Structure

This report documents the application of plan-driven software engineering methodology to the flight seating allocation problem:

- **Section 2: Requirements Specification** — Functional and non-functional requirements derived from business analysis
- **Section 3: System Design** — Activity diagrams modelling booking workflows
- **Section 4: Interaction Design** — Sequence diagrams detailing object collaborations for solo, group, and admin booking scenarios
- **Section 5: Domain Model** — Class diagrams defining system structure and relationships
- **Section 6: Algorithm Logic** — Detailed examination of constraint satisfaction implementation
- **Section 7: Prototype Demonstration** — Working system validation and test scenarios
- **Section 8: Reflection** — Critical evaluation of methodology application and learning outcomes

---

**Word Count**: This introduction provides approximately 800-900 words establishing academic context, business justification, requirements summary, and methodology alignment suitable for a software engineering assessment report.
