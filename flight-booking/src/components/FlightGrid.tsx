import React, { useState } from 'react';
import { FlightImpl } from '../models';
import type { SeatImpl } from '../models';
import { SeatingEngine } from '../engine/SeatingEngine';
import { SeatComponent } from './SeatComponent';
import { PassengerType, SeatType } from '../types';
import './FlightGrid.css';

export const FlightGrid: React.FC = () => {
  const [flight] = useState(() => new FlightImpl('FL001'));
  const [engine] = useState(() => new SeatingEngine(flight));
  const [, forceUpdate] = useState({});
  const [selectedSeats, setSelectedSeats] = useState<SeatImpl[]>([]);
  const [groupSize, setGroupSize] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [isVIP, setIsVIP] = useState(false);
  const [allowSplit, setAllowSplit] = useState(false);
  const [preferredSeatType, setPreferredSeatType] = useState<SeatType | 'ANY'>('ANY');
  const [passengerAge, setPassengerAge] = useState(30);
  const [isAdminOverride, setIsAdminOverride] = useState(false);
  const [seniorManualSelect, setSeniorManualSelect] = useState(false);

  // Force re-render when seat status changes
  const refresh = () => {
    forceUpdate({});
    setSelectedSeats([]);
  };

  const handleSeatClick = (seat: SeatImpl) => {
    if (selectedSeats.find(s => s.row === seat.row && s.column === seat.column)) {
      setSelectedSeats(selectedSeats.filter(s => !(s.row === seat.row && s.column === seat.column)));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleBookSolo = () => {
    const isSenior = passengerAge >= 60;

    try {
      let seat;

      if (isAdminOverride) {
        // Admin must select a specific seat
        if (selectedSeats.length === 0) {
          setMessage('ADMIN OVERRIDE: Please click a seat to select it first');
          return;
        }
        if (selectedSeats.length > 1) {
          setMessage('ADMIN OVERRIDE: For solo booking, select exactly 1 seat');
          return;
        }

        // Book the selected seat (even if broken)
        const selectedSeat = selectedSeats[0];
        if (selectedSeat.status === 'BROKEN') {
          selectedSeat.status = 'AVAILABLE'; // Fix it
        }
        selectedSeat.book();
        seat = selectedSeat;
      } else if (isSenior && seniorManualSelect) {
        // Senior manual selection: must select a specific seat
        if (selectedSeats.length === 0) {
          setMessage('Senior Manual Select: Please click a seat to select it first');
          return;
        }
        if (selectedSeats.length > 1) {
          setMessage('Senior Manual Select: For solo booking, select exactly 1 seat');
          return;
        }

        const selectedSeat = selectedSeats[0];

        // Validate: Seniors can only select Economy, No-Children, or Extra-Legroom
        if (selectedSeat.type !== SeatType.ECONOMY &&
            selectedSeat.type !== SeatType.NO_CHILDREN &&
            selectedSeat.type !== SeatType.EXTRA_LEGROOM) {
          setMessage(`Senior Manual Select: Cannot book ${selectedSeat.type}. Seniors can only select: Economy, No-Children, or Extra-Legroom.`);
          return;
        }

        // Cannot book broken seats (unlike admin)
        if (selectedSeat.status === 'BROKEN') {
          setMessage('Senior Manual Select: Cannot book broken seats. Please select an available seat.');
          return;
        }

        selectedSeat.book();
        seat = selectedSeat;
      } else {
        // Normal: use algorithm
        // Seniors can book ANY seat type through auto-assignment
        // (The benefit is they bypass gap constraints)
        const passenger = {
          id: `P${Date.now()}`,
          name: isSenior ? 'Senior Passenger' : 'Solo Passenger',
          age: passengerAge,
          isSenior,
          type: PassengerType.SOLO,
          canSitIn: () => true, // Seniors can book any type via auto
        };
        seat = engine.assignSeatRespectingGaps(passenger, isVIP || isSenior, preferredSeatType);
      }

      if (seat) {
        refresh();
        const adminInfo = isAdminOverride ? ' (ADMIN OVERRIDE - manual selection)' : '';
        const seniorManualInfo = isSenior && seniorManualSelect && !isAdminOverride ? ' (Senior - manual selection)' : '';
        const seniorAutoInfo = isSenior && !seniorManualSelect && !isAdminOverride ? ' (Senior - auto)' : '';
        const wasBroken = isAdminOverride && seat.status === 'BROKEN' ? ' (was broken, now fixed)' : '';
        setMessage(`Booked seat ${seat.row}${seat.column} (${seat.type}) - $${seat.price}${adminInfo}${seniorManualInfo}${seniorAutoInfo}${wasBroken}`);
      }
    } catch (error) {
      setMessage(`Error booking seat: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleBookGroup = () => {
    const hasSenior = passengerAge >= 60;

    try {
      let seats: SeatImpl[] = [];
      let splitInfo = '';

      if (isAdminOverride) {
        // Admin must select exact number of seats
        if (selectedSeats.length === 0) {
          setMessage(`ADMIN OVERRIDE: Please select ${groupSize} seats first by clicking on them`);
          return;
        }
        if (selectedSeats.length !== groupSize) {
          setMessage(`ADMIN OVERRIDE: Selected ${selectedSeats.length} seats but group size is ${groupSize}. Please select exactly ${groupSize} seats.`);
          return;
        }

        // Book the selected seats (even broken ones)
        for (const seat of selectedSeats) {
          if (seat.status === 'BROKEN') {
            seat.status = 'AVAILABLE'; // Fix it
          }
          seat.book();
          seats.push(seat);
        }
        splitInfo = ' (ADMIN OVERRIDE - manual selection)';
      } else {
        // Normal: use algorithm
        const passengers = Array(groupSize).fill(null).map((_, i) => ({
          id: `P${Date.now()}_${i}`,
          name: hasSenior && i === 0 ? `Senior Passenger ${i + 1}` : `Passenger ${i + 1}`,
          age: passengerAge,
          isSenior: hasSenior,
          type: i === 0 ? PassengerType.GROUP_LEAD : PassengerType.GROUP_MEMBER,
          canSitIn: (seatType: SeatType) => {
            if (hasSenior) {
              return seatType === SeatType.ECONOMY ||
                     seatType === SeatType.NO_CHILDREN ||
                     seatType === SeatType.EXTRA_LEGROOM;
            }
            return true;
          },
        }));

        if (groupSize > 6 || allowSplit) {
          seats = engine.assignGroupWithSplit(passengers, preferredSeatType) || [];
          splitInfo = ' (split across rows)';
        } else {
          const result = engine.assignGroupWithPreference(passengers, preferredSeatType);
          seats = result || [];
          splitInfo = ' (all together)';
        }
      }

      if (seats.length === groupSize) {
        refresh();
        const seatList = seats.map(s => `${s.row}${s.column}`).join(', ');
        const totalPrice = seats.reduce((sum, s) => sum + s.price, 0);
        const uniqueRows = new Set(seats.map(s => s.row)).size;
        const rowInfo = uniqueRows > 1 ? ` across ${uniqueRows} rows` : '';
        const seniorInfo = hasSenior && !isAdminOverride ? ' (Includes Senior)' : '';
        const fixedCount = seats.filter(s => s.status === 'BROKEN').length;
        const fixedInfo = fixedCount > 0 ? ` (${fixedCount} broken seats fixed)` : '';
        setMessage(`Booked ${seats.length} seats${rowInfo}: ${seatList} - Total: $${totalPrice}${seniorInfo}${splitInfo}${fixedInfo}`);
      } else {
        const typeMsg = preferredSeatType !== 'ANY' ? ` of type ${preferredSeatType}` : '';
        setMessage(`Cannot book${typeMsg} seats${isAdminOverride ? '' : ' together. Try Admin Override, "Allow split across rows", or changing seat type preference.'}`);
      }
    } catch (error) {
      setMessage(`Error booking group: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleReset = () => {
    window.location.reload();
  };

  const getCapacityInfo = () => {
    const total = flight.getCapacity();
    const booked = flight.seats.flat().filter(s => s.status === 'BOOKED').length;
    const broken = flight.brokenSeats.length;
    const percent = ((booked / total) * 100).toFixed(1);
    return { total, booked, broken, percent };
  };

  const { total, booked, broken, percent } = getCapacityInfo();
  const isSeventyPercentFull = flight.isSeventyPercentFull();

  const renderRow = (rowSeats: SeatImpl[], rowIndex: number) => {
    const rowNum = rowIndex + 1;
    const leftSeats = rowSeats.slice(0, 3); // A, B, C
    const rightSeats = rowSeats.slice(3);   // D, E, F

    return (
      <div key={rowNum} className="row">
        <span className="row-label">{rowNum}</span>
        <div className="seats-container">
          {leftSeats.map(seat => (
            <SeatComponent
              key={`${seat.row}${seat.column}`}
              seat={seat}
              isSelected={selectedSeats.some(s => s.row === seat.row && s.column === seat.column)}
              onClick={handleSeatClick}
            />
          ))}
        </div>
        <div className="aisle"></div>
        <div className="seats-container">
          {rightSeats.map(seat => (
            <SeatComponent
              key={`${seat.row}${seat.column}`}
              seat={seat}
              isSelected={selectedSeats.some(s => s.row === seat.row && s.column === seat.column)}
              onClick={handleSeatClick}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flight-container">
      <h2>Flight {flight.flightId} - Seating Plan</h2>

      <div style={{ marginBottom: '10px' }}>
        Capacity: {booked}/{total} booked ({percent}%) | Broken: {broken} seats |
        {isSeventyPercentFull && <span style={{ color: 'green', fontWeight: 'bold' }}> 70%+ Full - Extra-legroom 50% off!</span>}
      </div>

      <div className="main-content">
        <div className="grid-section">
          <div className="flight-grid">
            {flight.seats.map((rowSeats, index) => renderRow(rowSeats, index))}
          </div>

          <div className="legend">
            <div className="legend-item">
              <div className="legend-box business"></div>
              <span>Business ($500)</span>
            </div>
            <div className="legend-item">
              <div className="legend-box economy"></div>
              <span>Economy ($100)</span>
            </div>
            <div className="legend-item">
              <div className="legend-box extra-legroom"></div>
              <span>Extra Legroom (${isSeventyPercentFull ? '75' : '150'})</span>
            </div>
            <div className="legend-item">
              <div className="legend-box no-children"></div>
              <span>No Children ($120)</span>
            </div>
            <div className="legend-item">
              <div className="legend-box broken"></div>
              <span>Broken</span>
            </div>
            <div className="legend-item">
              <div className="legend-box booked"></div>
              <span>Booked</span>
            </div>
          </div>
        </div>

        <div className="controls">
          <h3>Booking Controls</h3>

          <label>
            Group Size:
            <select value={groupSize} onChange={(e) => setGroupSize(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7].map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>

          <label style={{ marginTop: '10px' }}>
            Preferred Seat Type:
            <select
              value={preferredSeatType}
              onChange={(e) => setPreferredSeatType(e.target.value as SeatType | 'ANY')}
            >
              <option value="ANY">Any (Best Available)</option>
              <option value={SeatType.BUSINESS}>Business ($500)</option>
              <option value={SeatType.EXTRA_LEGROOM}>Extra Legroom ($150)</option>
              <option value={SeatType.ECONOMY}>Economy ($100)</option>
              <option value={SeatType.NO_CHILDREN}>No Children ($120)</option>
            </select>
          </label>

          <label style={{ marginTop: '10px' }}>
            Passenger Age:
            <input
              type="number"
              value={passengerAge}
              onChange={(e) => setPassengerAge(Number(e.target.value))}
              min={0}
              max={120}
              style={{ width: '60px', marginLeft: '5px' }}
            />
            {passengerAge >= 60 && (
              <span style={{ color: 'blue', marginLeft: '5px', fontSize: '11px' }}>
                (Senior - Can book: Economy, No-Children, Extra-Legroom)
              </span>
            )}
          </label>

          {passengerAge >= 60 && (
            <>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '8px' }}>
                <input
                  type="checkbox"
                  checked={seniorManualSelect}
                  onChange={(e) => setSeniorManualSelect(e.target.checked)}
                />
                <strong style={{ color: 'blue' }}>Manual Seat Selection (Senior)</strong>
              </label>

              <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#e3f2fd', borderRadius: '4px', fontSize: '11px' }}>
                <strong>Senior Benefits (Age ≥ 60):</strong><br/>
                ✅ Auto mode: Can book ANY seat type (Business incl.)<br/>
                ✅ Manual mode: Can select Economy, No-Children, or Extra-Legroom only<br/>
                ❌ Manual mode: Cannot select Business Class<br/>
                ✅ Bypasses scattered-seats (gap) algorithm<br/>
                ✅ Same price as regular passengers<br/>
                {seniorManualSelect && (
                  <span style={{ color: 'blue' }}>
                    🖱️ Click a seat to select, then click Book
                  </span>
                )}
              </div>
            </>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '10px' }}>
            <input
              type="checkbox"
              checked={isVIP}
              onChange={(e) => setIsVIP(e.target.checked)}
            />
            VIP/Business Class (bypass gap constraints)
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
            <input
              type="checkbox"
              checked={isAdminOverride}
              onChange={(e) => setIsAdminOverride(e.target.checked)}
            />
            <strong style={{ color: 'red' }}>ADMIN OVERRIDE</strong> (bypass all rules)
          </label>

          {isAdminOverride && (
            <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#ffebee', borderRadius: '4px', fontSize: '12px' }}>
              <strong>Admin Mode Active:</strong><br/>
              1. Click seats to select them<br/>
              2. Click Book to book selected seats<br/>
              3. Can book broken seats<br/>
              4. Selected: {selectedSeats.length} seats
            </div>
          )}

          {groupSize > 1 && (
            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
              <input
                type="checkbox"
                checked={allowSplit}
                onChange={(e) => setAllowSplit(e.target.checked)}
              />
              Allow split across rows (if {'>'}6 or rows full)
            </label>
          )}

          <button onClick={groupSize === 1 ? handleBookSolo : handleBookGroup} style={{ marginTop: '15px' }}>
            Book {groupSize === 1 ? 'Solo' : `Group of ${groupSize}`}
          </button>

          <button onClick={handleReset} style={{ marginLeft: '10px', marginTop: '15px' }}>
            Reset Flight
          </button>

          <div style={{ marginTop: '15px', padding: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', fontSize: '12px' }}>
            <strong>Constraints Status:</strong><br/>
            {engine.validateNoSingleGaps() ? '✅ No single gaps' : '⚠️ Single gaps detected'}<br/>
            Groups {'>'}6 will auto-split
          </div>

          {message && (
            <div className={`message ${message.includes('Error') || message.includes('Cannot') ? 'error' : 'success'}`}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
