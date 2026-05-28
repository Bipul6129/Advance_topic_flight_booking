import { SeatImpl } from '../models/Seat';
import { FlightImpl } from '../models/Flight';
import type { Passenger, SeatingPreferences } from '../types';
import { SeatStatus, SeatType } from '../types';

export class SeatingEngine {
  flight: FlightImpl;

  constructor(flight: FlightImpl) {
    this.flight = flight;
  }

  assignSeat(_passenger: Passenger, preferences: SeatingPreferences = {}): SeatImpl | null {
    const availableSeats = this.flight.getAvailableSeats();

    if (availableSeats.length === 0) return null;

    // Score seats based on preferences
    const scoredSeats = availableSeats.map(seat => ({
      seat,
      score: this.calculateSeatScore(seat, preferences),
    }));

    scoredSeats.sort((a, b) => b.score - a.score);

    const selectedSeat = scoredSeats[0].seat;
    selectedSeat.book();

    return selectedSeat;
  }

  private calculateSeatScore(seat: SeatImpl, preferences: SeatingPreferences): number {
    let score = 0;

    // Solo passenger preferences
    if (preferences.preferWindow && seat.isWindow()) score += 10;
    if (preferences.preferAisle && seat.isAisle()) score += 8;
    if (preferences.avoidMiddle && seat.isMiddle()) score -= 5;

    // Default preferences for solo travelers
    if (!preferences.preferWindow && !preferences.preferAisle) {
      if (seat.isWindow()) score += 10;
      if (seat.isAisle()) score += 8;
      if (seat.isMiddle()) score += 2;
    }

    return score;
  }

  assignGroup(passengers: Passenger[]): SeatImpl[] | null {
    const groupSize = passengers.length;

    if (groupSize < 2 || groupSize > 7) {
      throw new Error('Group size must be between 2 and 7');
    }

    // Find consecutive seats in the same row
    const consecutiveSeats = this.findConsecutiveSeats(groupSize);

    if (!consecutiveSeats) return null;

    for (const seat of consecutiveSeats) {
      seat.book();
    }

    return consecutiveSeats;
  }

  private findConsecutiveSeats(count: number): SeatImpl[] | null {
    const enforceAisleConstraint = count <= 3; // Groups 2-3 must stay on one side

    for (const row of this.flight.seats) {
      const availableInRow = row.filter(s => s.status === SeatStatus.AVAILABLE);

      if (availableInRow.length >= count) {
        // Find the best consecutive block
        for (let i = 0; i <= availableInRow.length - count; i++) {
          const block = availableInRow.slice(i, i + count);

          const isConsecutive = enforceAisleConstraint
            ? block.every((seat, idx) => { // Groups 2-3: must not span aisle
                if (idx === 0) return true;
                return seat.isAdjacentForGroup(block[idx - 1]);
              })
            : block.every((seat, idx) => { // Groups 4+: can span aisle if needed
                if (idx === 0) return true;
                return seat.isAdjacentTo(block[idx - 1]);
              });

          if (isConsecutive) {
            return block;
          }
        }
      }
    }

    return null;
  }

  findBestSeats(count: number): SeatImpl[] {
    const availableSeats = this.flight.getAvailableSeats();

    // Score and sort all available seats
    const scoredSeats = availableSeats.map(seat => ({
      seat,
      score: this.calculateSeatScore(seat, {}),
    }));

    scoredSeats.sort((a, b) => b.score - a.score);

    return scoredSeats.slice(0, count).map(s => s.seat);
  }

  validateNoSingleGaps(): boolean {
    for (const row of this.flight.seats) {
      const bookedStatuses = row.map(s => s.status === SeatStatus.BOOKED);

      for (let i = 1; i < bookedStatuses.length - 1; i++) {
        // Check if there's a single available seat between two booked seats
        if (!bookedStatuses[i] && bookedStatuses[i - 1] && bookedStatuses[i + 1]) {
          // This is a single gap - should be avoided
          return false;
        }
      }
    }

    return true;
  }

  assignGroupWithSplit(passengers: Passenger[], preferredSeatType?: SeatType | 'ANY'): SeatImpl[] | null {
    const groupSize = passengers.length;

    if (groupSize < 2 || groupSize > 7) {
      throw new Error('Group size must be between 2 and 7');
    }

    const seatsPerRow = 6;

    // If group fits in one row, use normal group booking with preference
    if (groupSize <= seatsPerRow) {
      const consecutiveSeats = this.findConsecutiveSeatsWithPreference(groupSize, preferredSeatType);
      if (consecutiveSeats) {
        for (const seat of consecutiveSeats) {
          seat.book();
        }
        return consecutiveSeats;
      }
    }

    // Need to split across rows
    const allSeats: SeatImpl[] = [];
    let remaining = groupSize;

    for (const row of this.flight.seats) {
      if (remaining === 0) break;

      // Filter by preferred seat type if specified
      let availableInRow = row.filter(s => s.status === SeatStatus.AVAILABLE);
      if (preferredSeatType && preferredSeatType !== 'ANY') {
        availableInRow = availableInRow.filter(s => s.type === preferredSeatType);
      }

      const take = Math.min(availableInRow.length, remaining);

      if (take > 0) {
        // Take consecutive seats in this row
        const sortedAvailable = availableInRow.sort((a, b) =>
          a.getColumnIndex() - b.getColumnIndex()
        );

        for (let i = 0; i < take && i < sortedAvailable.length; i++) {
          allSeats.push(sortedAvailable[i]);
        }
        remaining -= take;
      }
    }

    if (remaining > 0) {
      return null; // Not enough seats
    }

    for (const seat of allSeats) {
      seat.book();
    }

    return allSeats;
  }

  assignGroupWithPreference(passengers: Passenger[], preferredSeatType?: SeatType | 'ANY'): SeatImpl[] | null {
    const groupSize = passengers.length;

    if (groupSize < 2 || groupSize > 7) {
      throw new Error('Group size must be between 2 and 7');
    }

    // Find consecutive seats in the same row, filtered by seat type preference
    const consecutiveSeats = this.findConsecutiveSeatsWithPreference(groupSize, preferredSeatType);

    if (!consecutiveSeats) return null;

    for (const seat of consecutiveSeats) {
      seat.book();
    }

    return consecutiveSeats;
  }

  private findConsecutiveSeatsWithPreference(count: number, preferredSeatType?: SeatType | 'ANY'): SeatImpl[] | null {
    const enforceAisleConstraint = count <= 3; // Groups 2-3 must stay on one side

    for (const row of this.flight.seats) {
      // Filter by preferred seat type if specified
      let availableInRow = row.filter(s => s.status === SeatStatus.AVAILABLE);
      if (preferredSeatType && preferredSeatType !== 'ANY') {
        availableInRow = availableInRow.filter(s => s.type === preferredSeatType);
      }

      if (availableInRow.length >= count) {
        // Find the best consecutive block
        for (let i = 0; i <= availableInRow.length - count; i++) {
          const block = availableInRow.slice(i, i + count);

          const isConsecutive = enforceAisleConstraint
            ? block.every((seat, idx) => { // Groups 2-3: must not span aisle
                if (idx === 0) return true;
                return seat.isAdjacentForGroup(block[idx - 1]);
              })
            : block.every((seat, idx) => { // Groups 4+: can span aisle if needed
                if (idx === 0) return true;
                return seat.isAdjacentTo(block[idx - 1]);
              });

          if (isConsecutive) {
            return block;
          }
        }
      }
    }

    return null;
  }

  assignSeatRespectingGaps(passenger: Passenger, isVIP: boolean = false, preferredSeatType?: SeatType | 'ANY'): SeatImpl | null {
    let availableSeats = this.flight.getAvailableSeats();

    if (availableSeats.length === 0) return null;

    // Filter by passenger's canSitIn permission
    availableSeats = availableSeats.filter(s => passenger.canSitIn(s.type));

    if (availableSeats.length === 0) return null;

    // Filter by preferred seat type if specified
    if (preferredSeatType && preferredSeatType !== 'ANY') {
      availableSeats = availableSeats.filter(s => s.type === preferredSeatType);
      if (availableSeats.length === 0) return null;
    }

    // For VIP or Senior, bypass gap constraints
    // Seniors can book: Economy, No-Children, Extra-Legroom (already filtered by canSitIn)
    if (isVIP) {
      // VIP gets priority for better seats (Business, Extra-legroom)
      // Seniors (isVIP=true from caller) get priority for allowed types
      const prioritySeats = availableSeats.filter(s =>
        s.type === SeatType.BUSINESS ||
        s.type === SeatType.EXTRA_LEGROOM ||
        s.type === SeatType.NO_CHILDREN
      );

      const seatsToUse = prioritySeats.length > 0 ? prioritySeats : availableSeats;

      if (seatsToUse.length > 0) {
        // Score and pick best seat
        const scored = seatsToUse.map(seat => ({
          seat,
          score: this.calculateGapAwareScore(seat)
        }));
        scored.sort((a, b) => b.score - a.score);
        const seat = scored[0].seat;
        seat.book();
        return seat;
      }
    }

    // For non-VIP/non-Senior, avoid creating single-seat gaps
    let validSeats = availableSeats.filter(seat => {
      // Skip if this is a middle seat and would create a gap
      if (seat.isMiddle()) {
        const row = this.flight.seats[seat.row - 1];
        const colIdx = seat.getColumnIndex();

        // Check if making this a solo booking would create a single gap
        const leftIsBooked = colIdx > 0 && row[colIdx - 1]?.status === SeatStatus.BOOKED;
        const rightIsBooked = colIdx < 5 && row[colIdx + 1]?.status === SeatStatus.BOOKED;

        if (leftIsBooked && rightIsBooked) {
          // This would create/is a single gap - avoid unless no choice
          return false;
        }
      }
      return true;
    });

    // Score seats and pick best
    const seatsToConsider = validSeats.length > 0 ? validSeats : availableSeats;
    const scoredSeats = seatsToConsider.map(seat => ({
      seat,
      score: this.calculateGapAwareScore(seat),
    }));

    scoredSeats.sort((a, b) => b.score - a.score);

    const selectedSeat = scoredSeats[0].seat;
    selectedSeat.book();

    return selectedSeat;
  }

  private calculateGapAwareScore(seat: SeatImpl): number {
    let score = 0;

    // Prefer window
    if (seat.isWindow()) score += 10;
    // Prefer aisle
    if (seat.isAisle()) score += 8;
    // Avoid middle if possible
    if (seat.isMiddle()) score += 2;

    // Bonus for Business/Extra-legroom
    if (seat.type === SeatType.BUSINESS) score += 5;
    if (seat.type === SeatType.EXTRA_LEGROOM) score += 3;

    // Penalize if it would create future single gap
    const row = this.flight.seats[seat.row - 1];
    const colIdx = seat.getColumnIndex();

    // If this is window and adjacent middle is available,
    // and other side of middle is booked, we'd create a gap
    if (seat.isWindow() && colIdx < 5) {
      const middleNeighbor = row[colIdx + 1];
      if (middleNeighbor?.status === SeatStatus.AVAILABLE) {
        const otherSide = row[colIdx + 2];
        if (otherSide?.status === SeatStatus.BOOKED) {
          // Booking window would leave middle as single gap
          score -= 3;
        }
      }
    }

    return score;
  }

  // Admin Override: Can book any seat including broken
  adminBookAnySeat(preferredSeatType?: SeatType | 'ANY'): SeatImpl | null {
    // Get ALL seats (booked, broken, available)
    const allSeats = this.flight.seats.flat();

    // Filter by preferred type if specified
    let candidates = allSeats;
    if (preferredSeatType && preferredSeatType !== 'ANY') {
      candidates = candidates.filter(s => s.type === preferredSeatType);
    }

    // Try broken seats first (admin can fix them), then available
    for (const seat of candidates) {
      if (seat.status === SeatStatus.BROKEN) {
        // Override: fix the seat and book it
        seat.status = SeatStatus.AVAILABLE;
        seat.book();
        return seat;
      }
      if (seat.status === SeatStatus.AVAILABLE) {
        seat.book();
        return seat;
      }
    }

    return null;
  }

  // Admin Override: Can book any group including broken seats
  adminBookGroupAny(groupSize: number, preferredSeatType?: SeatType | 'ANY'): SeatImpl[] | null {
    if (groupSize < 2 || groupSize > 7) {
      throw new Error('Group size must be between 2 and 7');
    }

    const seats: SeatImpl[] = [];

    for (const row of this.flight.seats) {
      if (seats.length >= groupSize) break;

      for (const seat of row) {
        if (seats.length >= groupSize) break;

        // Check seat type preference
        if (preferredSeatType && preferredSeatType !== 'ANY') {
          if (seat.type !== preferredSeatType) continue;
        }

        // Admin can book broken or available
        if (seat.status === SeatStatus.BROKEN || seat.status === SeatStatus.AVAILABLE) {
          if (seat.status === SeatStatus.BROKEN) {
            seat.status = SeatStatus.AVAILABLE; // Fix it
          }
          seat.book();
          seats.push(seat);
        }
      }
    }

    if (seats.length < groupSize) {
      // Not enough seats - release what we booked
      for (const seat of seats) {
        seat.release();
      }
      return null;
    }

    return seats;
  }
}
