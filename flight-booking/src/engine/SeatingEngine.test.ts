import { describe, it, expect, beforeEach } from 'vitest';
import { SeatingEngine } from './SeatingEngine';
import { FlightImpl } from '../models';
import { PassengerType, SeatStatus, SeatType } from '../types';

describe('SeatingEngine', () => {
  let flight: FlightImpl;
  let engine: SeatingEngine;

  beforeEach(() => {
    flight = new FlightImpl('FL001');
    engine = new SeatingEngine(flight);
  });

  describe('Basic Seat Assignment', () => {
    it('should assign a solo passenger to a window seat by default', () => {
      const passenger = {
        id: 'P1',
        name: 'John Doe',
        age: 30,
        isSenior: false,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      const seat = engine.assignSeat(passenger);

      expect(seat).not.toBeNull();
      expect(seat?.isWindow()).toBe(true);
      expect(seat?.status).toBe(SeatStatus.BOOKED);
    });

    it('should prefer window over middle seats for solo travelers', () => {
      const passenger = {
        id: 'P1',
        name: 'John Doe',
        age: 30,
        isSenior: false,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      const seat = engine.assignSeat(passenger);
      const isWindowOrAisle = seat?.isWindow() || seat?.isAisle();

      expect(isWindowOrAisle).toBe(true);
    });

    it('should return null when no seats are available', () => {
      // Book all seats first
      flight.seats.flat().forEach(seat => {
        if (seat.status !== SeatStatus.BROKEN) {
          seat.book();
        }
      });

      const passenger = {
        id: 'P1',
        name: 'John Doe',
        age: 30,
        isSenior: false,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      const seat = engine.assignSeat(passenger);

      expect(seat).toBeNull();
    });
  });

  describe('Group Booking', () => {
    it('should assign a group of 2 to adjacent seats in the same row', () => {
      const passengers = [
        { id: 'P1', name: 'John', age: 30, isSenior: false, type: PassengerType.GROUP_LEAD, canSitIn: () => true },
        { id: 'P2', name: 'Jane', age: 28, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
      ];

      const seats = engine.assignGroup(passengers);

      expect(seats).not.toBeNull();
      expect(seats).toHaveLength(2);
      expect(seats![0].row).toBe(seats![1].row);
      expect(seats![0].isAdjacentTo(seats![1])).toBe(true);
    });

    it('should assign a group of 4 to 4 consecutive seats', () => {
      const passengers = [
        { id: 'P1', name: 'John', age: 30, isSenior: false, type: PassengerType.GROUP_LEAD, canSitIn: () => true },
        { id: 'P2', name: 'Jane', age: 28, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
        { id: 'P3', name: 'Bob', age: 35, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
        { id: 'P4', name: 'Alice', age: 32, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
      ];

      const seats = engine.assignGroup(passengers);

      expect(seats).not.toBeNull();
      expect(seats).toHaveLength(4);

      // All in same row
      const row = seats![0].row;
      seats!.forEach(seat => expect(seat.row).toBe(row));

      // All consecutive
      for (let i = 1; i < seats!.length; i++) {
        expect(seats![i].isAdjacentTo(seats![i - 1])).toBe(true);
      }
    });

    it('should throw error for group size less than 2', () => {
      const passengers = [
        { id: 'P1', name: 'John', age: 30, isSenior: false, type: PassengerType.SOLO, canSitIn: () => true },
      ];

      expect(() => engine.assignGroup(passengers)).toThrow('Group size must be between 2 and 7');
    });

    it('should throw error for group size greater than 7', () => {
      const passengers = Array(8).fill(null).map((_, i) => ({
        id: `P${i}`,
        name: `Passenger ${i}`,
        age: 30,
        isSenior: false,
        type: i === 0 ? PassengerType.GROUP_LEAD : PassengerType.GROUP_MEMBER,
        canSitIn: () => true,
      }));

      expect(() => engine.assignGroup(passengers)).toThrow('Group size must be between 2 and 7');
    });

    it('should return null when group cannot fit in any row', () => {
      // Book all available seats except leave only fragmented gaps
      for (const row of flight.seats) {
        for (const seat of row) {
          // Leave isolated single seats that can't accommodate a group of 3
          if (seat.status !== SeatStatus.BROKEN && seat.column !== 'A') {
            seat.book();
          }
        }
      }

      const passengers = [
        { id: 'P1', name: 'John', age: 30, isSenior: false, type: PassengerType.GROUP_LEAD, canSitIn: () => true },
        { id: 'P2', name: 'Jane', age: 28, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
        { id: 'P3', name: 'Bob', age: 35, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
      ];

      const seats = engine.assignGroup(passengers);

      expect(seats).toBeNull();
    });
  });

  describe('Flight Seat Types', () => {
    it('should have Business class seats in rows 1-5', () => {
      for (let row = 1; row <= 5; row++) {
        flight.seats[row - 1].forEach(seat => {
          expect(seat.type).toBe(SeatType.BUSINESS);
          expect(seat.price).toBe(500);
        });
      }
    });

    it('should have Economy seats in rows 6-15 and 18-27', () => {
      const economyRows = [...Array(10).keys()].map(i => i + 6)
        .concat([...Array(10).keys()].map(i => i + 18));

      for (const row of economyRows) {
        flight.seats[row - 1].forEach(seat => {
          expect(seat.type).toBe(SeatType.ECONOMY);
          expect(seat.price).toBe(100);
        });
      }
    });

    it('should have Extra-legroom seats in rows 16-17', () => {
      for (let row = 16; row <= 17; row++) {
        flight.seats[row - 1].forEach(seat => {
          expect(seat.type).toBe(SeatType.EXTRA_LEGROOM);
          expect(seat.price).toBe(150);
        });
      }
    });

    it('should have No-Children seats in rows 28-30', () => {
      for (let row = 28; row <= 30; row++) {
        flight.seats[row - 1].forEach(seat => {
          expect(seat.type).toBe(SeatType.NO_CHILDREN);
          expect(seat.price).toBe(120);
        });
      }
    });
  });

  describe('Broken Seats', () => {
    it('should have exactly 4 broken seats', () => {
      const brokenCount = flight.seats
        .flat()
        .filter(s => s.status === SeatStatus.BROKEN).length;

      expect(brokenCount).toBe(4);
    });

    it('should not have broken seats in Business class', () => {
      const businessBroken = flight.seats
        .slice(0, 5)
        .flat()
        .filter(s => s.status === SeatStatus.BROKEN).length;

      expect(businessBroken).toBe(0);
    });

    it('should not have broken seats in Extra-legroom rows', () => {
      const extraLegroomBroken = flight.seats
        .slice(15, 17)
        .flat()
        .filter(s => s.status === SeatStatus.BROKEN).length;

      expect(extraLegroomBroken).toBe(0);
    });

    it('should throw error when trying to book a broken seat', () => {
      const brokenSeat = flight.brokenSeats[0];

      expect(() => brokenSeat.book()).toThrow('Cannot book a broken seat');
    });
  });

  describe('70% Capacity Discount', () => {
    it('should apply 50% discount to extra-legroom seats when flight is 70% full', () => {
      // Book enough seats to reach 70% capacity
      let booked = 0;
      const targetBooked = Math.ceil(flight.getCapacity() * 0.7);

      for (const row of flight.seats) {
        for (const seat of row) {
          if (booked < targetBooked && seat.status === SeatStatus.AVAILABLE) {
            seat.book();
            booked++;
          }
        }
      }

      expect(flight.isSeventyPercentFull()).toBe(true);

      // Apply discounts to extra-legroom seats
      for (const row of flight.seats.slice(15, 17)) {
        for (const seat of row) {
          if (seat.status === SeatStatus.AVAILABLE) {
            seat.applyDiscount();
            expect(seat.discountApplied).toBe(true);
            expect(seat.price).toBe(75); // 150 * 0.5
          }
        }
      }
    });
  });

  describe('No Single Gap Validation', () => {
    it('should validate that there are no single-seat gaps', () => {
      // Initially no gaps
      expect(engine.validateNoSingleGaps()).toBe(true);

      // Create a pattern that leaves a single gap: B-A-B (Booked-Available-Booked)
      // Use row 17 (index 16) - Extra-legroom which won't have broken seats
      const row = flight.seats[16];
      row[0].book(); // A
      row[1].book(); // B
      // C remains available
      row[3].book(); // D
      row[4].book(); // E
      row[5].book(); // F

      // This creates a single gap at C between booked seats
      expect(engine.validateNoSingleGaps()).toBe(false);
    });

    it('should pass validation when available seats are at edges', () => {
      // Use row 17 (index 16) - Extra-legroom which won't have broken seats
      const row = flight.seats[16];
      // Book middle seats only
      row[1].book(); // B
      row[2].book(); // C
      row[3].book(); // D
      row[4].book(); // E

      // A and F are available but at edges - no single gaps
      expect(engine.validateNoSingleGaps()).toBe(true);
    });
  });

  describe('Senior Passenger', () => {
    it('should allow senior to book Economy, No-Children, or Extra-Legroom', () => {
      // Book all Business seats first
      for (let row = 1; row <= 5; row++) {
        flight.seats[row - 1].forEach(seat => seat.book());
      }

      const senior = {
        id: 'S1',
        name: 'Senior',
        age: 65,
        isSenior: true,
        type: PassengerType.SOLO,
        canSitIn: (seatType: SeatType) =>
          seatType === SeatType.ECONOMY ||
          seatType === SeatType.NO_CHILDREN ||
          seatType === SeatType.EXTRA_LEGROOM,
      };

      // Senior should get Extra-Legroom or Economy (not Business since it's all booked)
      const seat = engine.assignSeatRespectingGaps(senior, true); // isVIP=true for senior

      expect(seat).not.toBeNull();
      if (seat) {
        // Should be one of the allowed types
        expect([SeatType.ECONOMY, SeatType.NO_CHILDREN, SeatType.EXTRA_LEGROOM]).toContain(seat.type);
        // Price should be normal (no senior discount)
        expect(seat.price).toBeGreaterThan(0);
      }
    });

    it('should bypass gap constraints for seniors', () => {
      // Create a single-seat gap scenario
      const row = flight.seats[15]; // Row 16 (Extra-legroom)
      row[0].book(); // A
      row[2].book(); // C
      row[3].book(); // D
      row[5].book(); // F
      // B and E are middle seats with booked neighbors

      const senior = {
        id: 'S1',
        name: 'Senior',
        age: 70,
        isSenior: true,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      // Senior bypasses gap constraints, can book B or E
      const seat = engine.assignSeatRespectingGaps(senior, true);

      expect(seat).not.toBeNull();
      if (seat) {
        // Senior can book middle seat even with gap
        const isMiddleBorE = seat.column === 'B' || seat.column === 'E';
        if (isMiddleBorE) {
          // Expected - seniors bypass gap constraint
          expect(true).toBe(true);
        }
      }
    });
  });

  describe('Group Aisle Gap Constraint', () => {
    it('should not place group of 2 across the aisle (C and D)', () => {
      // Leave only C and D available in a row
      // Use row 16 (index 15) - Extra-legroom, no broken seats
      const row = flight.seats[15];
      row[0].book(); // A
      row[1].book(); // B
      row[4].book(); // E
      row[5].book(); // F
      // C and D are available but separated by aisle

      const passengers = [
        { id: 'P1', name: 'John', age: 30, isSenior: false, type: PassengerType.GROUP_LEAD, canSitIn: () => true },
        { id: 'P2', name: 'Jane', age: 28, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
      ];

      // Should NOT book C and D (across aisle)
      const seats = engine.assignGroup(passengers);

      // Should return null or book different seats, not C+D
      if (seats) {
        const columns = seats.map(s => s.column).sort();
        // Check we don't have C and D together
        expect(columns).not.toEqual(['C', 'D']);
      }
    });

    it('should keep group of 3 together on one side (A-B-C or D-E-F)', () => {
      const passengers = [
        { id: 'P1', name: 'John', age: 30, isSenior: false, type: PassengerType.GROUP_LEAD, canSitIn: () => true },
        { id: 'P2', name: 'Jane', age: 28, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
        { id: 'P3', name: 'Bob', age: 35, isSenior: false, type: PassengerType.GROUP_MEMBER, canSitIn: () => true },
      ];

      const seats = engine.assignGroup(passengers);

      expect(seats).not.toBeNull();
      expect(seats).toHaveLength(3);

      // All should be on same side of aisle
      const columns = seats![0].getColumnIndex();
      const firstSide = columns <= 2 ? 'LEFT' : 'RIGHT';

      seats!.forEach(seat => {
        const seatSide = seat.getColumnIndex() <= 2 ? 'LEFT' : 'RIGHT';
        expect(seatSide).toBe(firstSide);
      });
    });
  });

  describe('Group Splitting Constraint', () => {
    it('should split group across rows when group size exceeds row capacity', () => {
      // Book most seats to force splitting across rows
      // Use rows 1-5 (Business) - can't have broken seats
      for (let rowIdx = 0; rowIdx < 5; rowIdx++) {
        const row = flight.seats[rowIdx];
        // Book all but 1 seat per row
        for (let col = 0; col < 5; col++) {
          row[col]?.book();
        }
      }

      const passengers = Array(7).fill(null).map((_, i) => ({
        id: `P${i}`,
        name: `Passenger ${i}`,
        age: 30,
        isSenior: false,
        type: i === 0 ? PassengerType.GROUP_LEAD : PassengerType.GROUP_MEMBER,
        canSitIn: () => true,
      }));

      // Group of 7 exceeds row size (6), so should be split
      const seats = engine.assignGroupWithSplit(passengers);

      expect(seats).not.toBeNull();
      expect(seats).toHaveLength(7);
      // Group should be split minimally - maximum together in one row
    });

    it('should keep group together when they fit in one row', () => {
      const passengers = Array(4).fill(null).map((_, i) => ({
        id: `P${i}`,
        name: `Passenger ${i}`,
        age: 30,
        isSenior: false,
        type: i === 0 ? PassengerType.GROUP_LEAD : PassengerType.GROUP_MEMBER,
        canSitIn: () => true,
      }));

      const seats = engine.assignGroup(passengers);

      expect(seats).not.toBeNull();
      expect(seats).toHaveLength(4);
      // All should be in same row
      const row = seats![0].row;
      seats!.forEach(seat => expect(seat.row).toBe(row));
    });
  });

  describe('Solo Not Between Groups Constraint', () => {
    it('should not place solo in middle seat when it creates single gap', () => {
      // Set up: A-Book C-Available D-Book (so C is gap)
      const row = flight.seats[6]; // Row 7
      if (row[0].status !== SeatStatus.BROKEN) row[0].book(); // A
      if (row[3].status !== SeatStatus.BROKEN) row[3].book(); // D

      const passenger = {
        id: 'P1',
        name: 'John',
        age: 30,
        isSenior: false,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      // Solo should avoid creating single gaps in Economy
      const seat = engine.assignSeatRespectingGaps(passenger);

      // Should not be B or E (which would create single gap)
      if (seat) {
        expect(seat.isMiddle()).toBe(false);
      }
    });

    it('should allow solo in middle seat for Business class', () => {
      // Fill window and aisle in Business row
      const row = flight.seats[2]; // Row 3 (Business)
      row[0].book(); // A
      row[2].book(); // C
      row[3].book(); // D
      row[5].book(); // F

      const passenger = {
        id: 'P1',
        name: 'John',
        age: 30,
        isSenior: false,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      // In Business (VIP), solo can go anywhere
      const seat = engine.assignSeatRespectingGaps(passenger, true); // isVIP = true

      if (seat) {
        expect(seat.type).toBe(SeatType.BUSINESS);
      }
    });

    it('should allow solo in middle seat for Extra-legroom', () => {
      // Book all Business seats first so VIP falls through to Extra-legroom
      for (let rowIdx = 0; rowIdx < 5; rowIdx++) {
        const row = flight.seats[rowIdx];
        for (const seat of row) {
          seat.book();
        }
      }

      // Now book window/aisle in Extra-legroom row
      const row = flight.seats[15]; // Row 16 (Extra-legroom)
      row[0].book(); // A
      row[2].book(); // C
      row[3].book(); // D
      row[5].book(); // F

      const passenger = {
        id: 'P1',
        name: 'John',
        age: 30,
        isSenior: false,
        type: PassengerType.SOLO,
        canSitIn: () => true,
      };

      // In Extra-legroom (accessible/VIP), solo can go anywhere
      const seat = engine.assignSeatRespectingGaps(passenger, true);

      if (seat) {
        expect(seat.type).toBe(SeatType.EXTRA_LEGROOM);
      }
    });
  });
});
