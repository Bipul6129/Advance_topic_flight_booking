# 8. Conclusion and Reflection

## 8.1 Conclusion

This project successfully applied a plan-driven software development methodology (V-Model) to design and implement a flight seating allocation system. The core achievement was developing a constraint satisfaction algorithm that balances competing requirements: passenger preferences, group cohesion, revenue optimisation, and operational constraints.

The implemented scoring algorithm demonstrated how weighted decision-making can resolve complex allocation problems. By assigning scores based on seat position (window +10, aisle +8, middle +2), type bonuses (business +5), and gap penalties (-3), the system makes intelligent trade-offs that maximise both customer satisfaction and aircraft capacity utilisation.

Key technical outcomes include:
- **Requirements Traceability**: All 10 functional requirements (FR1-FR10) were mapped to design artifacts and implementation code
- **Algorithm Validation**: The prototype handles edge cases including group splitting, senior privileges, and admin overrides
- **UML Documentation**: Complete design documentation showing system behaviour, interactions, and structure

The project demonstrates that constraint satisfaction problems require rigorous analysis before implementation. The gap prevention algorithm—preventing single isolated seats—proved particularly interesting as it touches on bin-packing optimisation, where the goal is preserving sellable seat blocks rather than filling seats sequentially.

## 8.2 Reflection on Learning

### 8.2.1 What This Module Taught Me

**Technical Skills:**
The most significant learning was understanding how theoretical algorithms translate into maintainable software. Writing the `SeatingEngine` class forced me to think about separation of concerns: the algorithm logic should not know about UI components, and domain models (Seat, Flight) should encapsulate their own behaviour. This reinforced why we study design patterns and clean architecture.

The module also deepened my understanding of TypeScript's type system. Using `const` assertions for enums and deriving union types through `typeof SeatType[keyof typeof SeatType]` showed how powerful type-safe programming can be. The compiler becomes a design verifier, catching logic errors before runtime.

**Software Engineering Process:**
The V-Model emphasis showed me why documentation matters. Initially, I wanted to jump straight into coding the algorithm. However, creating activity diagrams and sequence diagrams first revealed gaps in my understanding—particularly around how group cohesion rules interact with the aisle constraint. The design phase caught these issues before they became implementation bugs.

I also learned that non-functional requirements (NFRs) are often harder than functional ones. Ensuring the algorithm responds within 500ms (NFR1) required optimising the seat search loop rather than brute-forcing through all combinations.

### 8.2.2 Module Leader Support

The module was well-structured with clear expectations for each deliverable. The assessment brief explicitly walking through video sections (11.1 Introduction through 11.5 Conclusion) removed ambiguity about submission requirements. The provided seating constraints were detailed enough to implement without constant clarification.

The humour in the brief—specifically the invitation to be honest in the reflection including the observation that "Dr. Cain is a bit weird"—created a more relaxed atmosphere. It signals that student feedback is genuinely valued rather than being a box-ticking exercise. That said, while the joke about screws being loose is amusing, the module was actually well-organised with materials provided on time and criteria clearly explained.

### 8.2.3 Constructive Criticism

If I were to suggest improvements:

1. **Earlier Prototype Validation**: The gap between design documentation (UML) and working prototype felt abrupt. An intermediate checkpoint—perhaps validating a simplified algorithm on paper with sample data—would have caught edge cases earlier.

2. **Group vs. Individual Balance**: The seating problem works well individually, but discussing constraint satisfaction strategies in small groups before implementation might surface more creative solutions than working in isolation.

3. **Real-world Complexity**: The business rules given were excellent, but seeing how real airline systems handle overbooking, seat changes, and no-shows would add valuable context. Perhaps a case study of an actual airline's constraints (even anonymised) would bridge the gap between academic exercise and industry practice.

### 8.2.4 What I Am Carrying Forward

**Constraint Thinking**: I will approach future problems by explicitly listing constraints and their priorities before writing code. The lesson that "optimal" means "best within constraints" rather than "mathematically perfect" is valuable.

**Documentation as Design**: I now create sequence diagrams or flowcharts before implementing complex workflows. The time investment pays off in fewer integration issues.

**Type-Driven Development**: Using TypeScript's type system to model domain constraints (e.g., `SeatType`, `PassengerType`) is a technique I will apply in future projects. When the compiler enforces business rules, runtime errors decrease significantly.

**Scoring Algorithms**: The weighted scoring approach is applicable beyond seating—any recommendation system (product suggestions, resource allocation, scheduling) can use similar techniques.

## 8.3 Final Thoughts

This module bridged theory and practice effectively. The seating allocation problem was complex enough to be interesting but constrained enough to be completable within the timeframe. The emphasis on UML documentation and plan-driven methodology felt initially heavy but proved valuable when implementation challenges arose—I could refer back to sequence diagrams to verify object interactions rather than guessing.

The assessment structure (video + report + prototype) allowed demonstrating different skills: communication in the video, analytical thinking in the report, and technical implementation in the code. Each component reinforced the others.

If Dr. Cain does have a few screws loose, they are apparently the right ones for running a module that actually prepares students for real software engineering challenges. The slightly eccentric sense of humour in the brief humanised what could have been a dry, prescriptive assessment. I leave this module with better design skills, stronger TypeScript knowledge, and an appreciation for why we document before we code.

---

**Word Count**: Approximately 750 words for the conclusion and reflection section.
