// Use const objects instead of enums for erasableSyntaxOnly compatibility
export const SeatType = {
  BUSINESS: 'BUSINESS',
  ECONOMY: 'ECONOMY',
  EXTRA_LEGROOM: 'EXTRA_LEGROOM',
  NO_CHILDREN: 'NO_CHILDREN',
} as const;
export type SeatType = typeof SeatType[keyof typeof SeatType];

export const SeatStatus = {
  AVAILABLE: 'AVAILABLE',
  BOOKED: 'BOOKED',
  BROKEN: 'BROKEN',
} as const;
export type SeatStatus = typeof SeatStatus[keyof typeof SeatStatus];

export const PassengerType = {
  SOLO: 'SOLO',
  GROUP_LEAD: 'GROUP_LEAD',
  GROUP_MEMBER: 'GROUP_MEMBER',
} as const;
export type PassengerType = typeof PassengerType[keyof typeof PassengerType];

export interface Seat {
  row: number;
  column: string;
  type: SeatType;
  status: SeatStatus;
  price: number;
  discountApplied: boolean;
  book(): void;
  release(): void;
  applyDiscount(): void;
  isAdjacentTo(other: Seat): boolean;
}

export interface Passenger {
  id: string;
  name: string;
  age: number;
  isSenior: boolean;
  type: PassengerType;
  canSitIn(seatType: SeatType): boolean;
}

export interface Booking {
  bookingId: string;
  passengers: Passenger[];
  seats: Seat[];
  isAdminOverride: boolean;
  createdAt: Date;
  confirm(): void;
  cancel(): void;
  getTotalPrice(): number;
}

export interface Flight {
  flightId: string;
  seats: Seat[][];
  brokenSeats: Seat[];
  bookingThreshold: number;
  getCapacity(): number;
  isSeventyPercentFull(): boolean;
  generateBrokenSeats(): void;
}

export interface SeatingPreferences {
  preferWindow?: boolean;
  preferAisle?: boolean;
  avoidMiddle?: boolean;
}
