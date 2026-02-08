import { Component, OnInit } from '@angular/core';
import { Booking, BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-booking-screen',
  template: `
    <div class="container">
      <div class="card">
        <h2>Book Tickets</h2>
        
        <div class="form-group">
          <label>Travel Date</label>
          <input type="date" [(ngModel)]="date" (change)="onDateChange()">
        </div>
        
        <div class="form-group">
          <label>Mobile Number</label>
          <input 
            type="tel" 
            placeholder="Enter 10-digit number" 
            [(ngModel)]="mobile"
            (input)="formatMobile()"
            (keypress)="onlyNumbers($event)"
            maxlength="10"
            pattern="[0-9]{10}"
          >
        </div>

        <div class="bus-layout">
          <div class="driver-area">Driver</div>
          <div class="seats-grid">
            <ng-container *ngFor="let row of rows">
              <!-- Left Side -->
              <button 
                *ngFor="let col of ['A', 'B']"
                class="seat"
                [class.selected]="isSelected(col + row)"
                [disabled]="isOccupied(col + row)"
                (click)="toggleSeat(col + row)"
              >
                {{col}}{{row}}
              </button>
              
              <div class="aisle">{{row}}</div>

              <!-- Right Side -->
              <button 
                *ngFor="let col of ['C', 'D']"
                class="seat"
                [class.selected]="isSelected(col + row)"
                [disabled]="isOccupied(col + row)"
                (click)="toggleSeat(col + row)"
              >
                {{col}}{{row}}
              </button>
            </ng-container>
          </div>
          
          <div class="legend">
            <div class="legend-item"><div class="legend-box available"></div> Available</div>
            <div class="legend-item"><div class="legend-box selected"></div> Selected</div>
            <div class="legend-item"><div class="legend-box booked"></div> Booked</div>
          </div>
        </div>

        <div style="margin-top: 2rem">
          <button class="btn-primary" (click)="handleBook()" [disabled]="selectedSeats.length === 0">
            Book {{selectedSeats.length}} Seats
          </button>
        </div>
      </div>

      <!-- Modal -->
      <div class="modal-overlay" *ngIf="showModal" (click)="showModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="success-icon">
            <span style="font-size: 48px">✅</span>
          </div>
          <h3>Booking Confirmed!</h3>
          <div class="info-grid">
            <span class="label">Booking ID</span>
            <span class="value">{{lastBooking?.id}}</span>
            
            <span class="label">Date</span>
            <span class="value">{{lastBooking?.travelDate}}</span>
            
            <span class="label">Mobile</span>
            <span class="value">{{lastBooking?.mobile}}</span>
            
            <span class="label">Seats</span>
            <span class="value">{{lastBooking?.seats?.join(', ')}}</span>
          </div>
          <button class="btn-primary" (click)="showModal = false">Done</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bus-layout {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 2rem;
      background: #f1f5f9;
      border-radius: 20px;
      width: max-content;
      margin: 0 auto;
    }
    .driver-area {
      width: 100%;
      text-align: right;
      padding-bottom: 1rem;
      border-bottom: 2px dashed #cbd5e1;
      color: #64748b;
      font-weight: bold;
    }
    .seats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr) 40px repeat(2, 1fr);
      gap: 10px;
    }
    .aisle {
      grid-column: 3;
      text-align: center;
      color: #cbd5e1;
      font-size: 0.8rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .seat {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      border: none;
      background: var(--seat-available);
      font-size: 0.75rem;
      font-weight: 600;
      color: #64748b;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .seat:hover:not(:disabled) { transform: scale(1.1); background: #cbd5e1; }
    .seat.selected { background: var(--seat-selected); color: white; }
    .seat:disabled { background: var(--seat-booked); color: white; opacity: 0.7; cursor: not-allowed; }
    
    .legend { display: flex; gap: 1.5rem; margin-top: 1rem; font-size: 0.875rem; color: #64748b; }
    .legend-item { display: flex; align-items: center; gap: 0.5rem; }
    .legend-box { width: 16px; height: 16px; border-radius: 4px; }
    .legend-box.available { background: var(--seat-available); }
    .legend-box.selected { background: var(--seat-selected); }
    .legend-box.booked { background: var(--seat-booked); }

    /* Modal */
    .modal-overlay {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex; align-items: center; justify-content: center;
      backdrop-filter: blur(4px);
      z-index: 1000;
    }
    .modal {
      background: white; padding: 2rem; border-radius: 12px;
      width: 90%; max-width: 400px; text-align: center;
    }
    .success-icon {
      font-size: 3rem; color: var(--success); margin-bottom: 1rem;
    }
    .info-grid {
      display: grid; grid-template-columns: auto 1fr; gap: 0.75rem 1.5rem;
      text-align: left; margin: 1.5rem 0; background: #f8fafc; padding: 1rem; border-radius: 8px;
    }
    .label { color: #64748b; font-size: 0.875rem; }
    .value { font-weight: 600; }
  `]
})
export class BookingScreenComponent implements OnInit {
  date: string = new Date().toISOString().split('T')[0];
  mobile: string = '';
  selectedSeats: string[] = [];
  occupiedSeats: string[] = [];
  rows = Array.from({ length: 15 }, (_, i) => i + 1);

  showModal = false;
  lastBooking: Booking | null = null;

  constructor(private bookingService: BookingService) { }

  ngOnInit() {
    this.refreshOccupied();
  }

  onDateChange() {
    this.refreshOccupied();
    this.selectedSeats = [];
  }

  refreshOccupied() {
    this.occupiedSeats = this.bookingService.getOccupiedSeats(this.date);
  }

  formatMobile() {
    this.mobile = this.mobile.replace(/[^0-9]/g, '').slice(0, 10);
  }

  onlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault();
    }
  }

  isOccupied(seat: string): boolean {
    return this.occupiedSeats.includes(seat);
  }

  isSelected(seat: string): boolean {
    return this.selectedSeats.includes(seat);
  }

  toggleSeat(seat: string) {
    if (this.isOccupied(seat)) return;

    if (this.selectedSeats.includes(seat)) {
      this.selectedSeats = this.selectedSeats.filter(s => s !== seat);
    } else {
      this.selectedSeats.push(seat);
    }
  }

  handleBook() {
    if (this.mobile.length < 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    const validation = this.bookingService.validateBooking(this.date, this.mobile, this.selectedSeats);
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    const newBooking: Booking = {
      id: "BK" + Date.now().toString().slice(-6),
      travelDate: this.date,
      mobile: this.mobile,
      seats: [...this.selectedSeats].sort(),
      isBoarded: false,
      createdAt: Date.now()
    };

    this.bookingService.addBooking(newBooking);
    this.lastBooking = newBooking;
    this.showModal = true;
    this.refreshOccupied();
    this.selectedSeats = [];
  }
}
