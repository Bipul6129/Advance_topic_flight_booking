import React from 'react';
import { SeatImpl } from '../models';
import { SeatStatus, SeatType } from '../types';
import './SeatComponent.css';

interface SeatComponentProps {
  seat: SeatImpl;
  isSelected: boolean;
  onClick: (seat: SeatImpl) => void;
}

export const SeatComponent: React.FC<SeatComponentProps> = ({ seat, isSelected, onClick }) => {
  const getSeatClass = (): string => {
    const classes = ['seat'];

    // Status takes precedence
    if (seat.status === SeatStatus.BROKEN) {
      classes.push('broken');
    } else if (seat.status === SeatStatus.BOOKED) {
      classes.push('booked');
    } else {
      // Type styling for available seats
      switch (seat.type) {
        case SeatType.BUSINESS:
          classes.push('business');
          break;
        case SeatType.EXTRA_LEGROOM:
          classes.push('extra-legroom');
          break;
        case SeatType.NO_CHILDREN:
          classes.push('no-children');
          break;
        default:
          classes.push('economy');
      }
    }

    if (isSelected) {
      classes.push('selected');
    }

    return classes.join(' ');
  };

  const handleClick = () => {
    if (seat.status === SeatStatus.AVAILABLE) {
      onClick(seat);
    }
  };

  return (
    <div
      className={getSeatClass()}
      onClick={handleClick}
      title={`${seat.row}${seat.column} - ${seat.type} - $${seat.price}`}
    >
      {seat.column}
    </div>
  );
};
