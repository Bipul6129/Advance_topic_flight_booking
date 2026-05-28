import { SeatType, SeatStatus } from '../types';
import { SeatImpl } from './Seat';

export class FlightImpl {
  flightId: string;
  seats: SeatImpl[][];
  brokenSeats: SeatImpl[];
  bookingThreshold: number;

  constructor(flightId: string) {
    this.flightId = flightId;
    this.seats = [];
    this.brokenSeats = [];
    this.bookingThreshold = 0.7;
    this.initializeSeats();
    this.generateBrokenSeats();
  }

  private initializeSeats(): void {
    const columns = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let row = 1; row <= 30; row++) {
      const rowSeats: SeatImpl[] = [];
      const seatType = this.getSeatTypeForRow(row);
      const price = this.getPriceForSeatType(seatType);

      for (const column of columns) {
        const seat = new SeatImpl(row, column, seatType, price);
        rowSeats.push(seat);
      }
      this.seats.push(rowSeats);
    }
  }

  private getSeatTypeForRow(row: number): SeatType {
    if (row >= 1 && row <= 5) return SeatType.BUSINESS;
    if (row >= 16 && row <= 17) return SeatType.EXTRA_LEGROOM;
    if (row >= 28 && row <= 30) return SeatType.NO_CHILDREN;
    return SeatType.ECONOMY;
  }

  private getPriceForSeatType(type: SeatType): number {
    switch (type) {
      case SeatType.BUSINESS: return 500;
      case SeatType.EXTRA_LEGROOM: return 150;
      case SeatType.NO_CHILDREN: return 120;
      case SeatType.ECONOMY: return 100;
      default: return 100;
    }
  }

  getCapacity(): number {
    return 30 * 6; // 30 rows, 6 seats per row
  }

  isSeventyPercentFull(): boolean {
    const bookedSeats = this.seats.flat().filter(s => s.status === SeatStatus.BOOKED).length;
    return bookedSeats / this.getCapacity() >= this.bookingThreshold;
  }

  generateBrokenSeats(): void {
    const availableForBroken: SeatImpl[] = [];

    for (const row of this.seats) {
      for (const seat of row) {
        // Broken seats are never in Business or Extra-legroom
        if (seat.type !== SeatType.BUSINESS && seat.type !== SeatType.EXTRA_LEGROOM) {
          availableForBroken.push(seat);
        }
      }
    }

    // Randomly select 4 seats
    const shuffled = [...availableForBroken].sort(() => 0.5 - Math.random());
    this.brokenSeats = shuffled.slice(0, 4);

    for (const seat of this.brokenSeats) {
      seat.status = SeatStatus.BROKEN;
    }
  }

  getSeat(row: number, column: string): SeatImpl | undefined {
    const rowSeats = this.seats[row - 1];
    if (!rowSeats) return undefined;
    return rowSeats.find(s => s.column === column);
  }

  getAvailableSeats(): SeatImpl[] {
    return this.seats.flat().filter(s => s.status === SeatStatus.AVAILABLE);
  }
}
