import { SeatType, SeatStatus } from '../types';

export class SeatImpl {
  row: number;
  column: string;
  type: SeatType;
  status: SeatStatus;
  price: number;
  discountApplied: boolean;

  constructor(row: number, column: string, type: SeatType, price: number) {
    this.row = row;
    this.column = column;
    this.type = type;
    this.status = SeatStatus.AVAILABLE;
    this.price = price;
    this.discountApplied = false;
  }

  book(): void {
    if (this.status === SeatStatus.BROKEN) {
      throw new Error('Cannot book a broken seat');
    }
    this.status = SeatStatus.BOOKED;
  }

  release(): void {
    if (this.status === SeatStatus.BROKEN) {
      throw new Error('Cannot release a broken seat');
    }
    this.status = SeatStatus.AVAILABLE;
  }

  applyDiscount(): void {
    if (!this.discountApplied) {
      this.price = this.price * 0.5;
      this.discountApplied = true;
    }
  }

  isAdjacentTo(other: SeatImpl): boolean {
    return this.row === other.row &&
      Math.abs(this.getColumnIndex() - other.getColumnIndex()) === 1;
  }

  // For groups: seats must be on same side of aisle (ABC or DEF)
  isAdjacentForGroup(other: SeatImpl): boolean {
    if (this.row !== other.row) return false;

    const thisIdx = this.getColumnIndex();
    const otherIdx = other.getColumnIndex();

    // Check they're adjacent in column index
    if (Math.abs(thisIdx - otherIdx) !== 1) return false;

    // Check they don't span the aisle (between C and D)
    // C is index 2, D is index 3 - these should NOT be adjacent for groups
    const thisSide = thisIdx <= 2 ? 'LEFT' : 'RIGHT';  // A,B,C = left
    const otherSide = otherIdx <= 2 ? 'LEFT' : 'RIGHT'; // D,E,F = right

    return thisSide === otherSide;
  }

  getColumnIndex(): number {
    const columns = ['A', 'B', 'C', 'D', 'E', 'F'];
    return columns.indexOf(this.column);
  }

  isWindow(): boolean {
    return this.column === 'A' || this.column === 'F';
  }

  isAisle(): boolean {
    return this.column === 'C' || this.column === 'D';
  }

  isMiddle(): boolean {
    return this.column === 'B' || this.column === 'E';
  }
}
