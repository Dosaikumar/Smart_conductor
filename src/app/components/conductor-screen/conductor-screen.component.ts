import { Component, OnInit } from '@angular/core';
import { Booking, BookingService } from '../../services/booking.service';
import { AlgorithmService } from '../../services/algorithm.service';

@Component({
    selector: 'app-conductor-screen',
    template: `
    <div class="container" style="max-width: 800px">
      <div class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem">
          <h2>Boarding Sequence</h2>
          <input type="date" [(ngModel)]="date" (change)="loadData()">
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Seq.</th>
                <th>Booking ID</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngIf="sequence.length === 0">
                <td colspan="5" style="text-align: center; padding: 2rem">No bookings found for this date.</td>
              </tr>
              <tr *ngFor="let b of sequence">
                <td><span style="font-weight: bold; fontSize: 1.1em">#{{b.sequenceNo}}</span></td>
                <td>{{b.id}}</td>
                <td>{{b.seats.join(', ')}}</td>
                <td>
                  <span class="status-badge" [class.boarded]="b.isBoarded" [class.pending]="!b.isBoarded">
                    {{b.isBoarded ? 'Boarded' : 'Pending'}}
                  </span>
                </td>
                <td>
                  <div style="display: flex; gap: 0.5rem">
                    <a [href]="'tel:' + b.mobile" class="action-btn btn-call" title="Call Passenger">
                      <span>📞</span>
                    </a>
                    <button 
                      class="action-btn"
                      style="background: #fee2e2; color: #991b1b"
                      (click)="cancelTicket(b.id)"
                      title="Cancel Booking"
                    >
                      <span>🗑️</span>
                    </button>
                    <button 
                      class="action-btn"
                      [style.background]="b.isBoarded ? '#fee2e2' : '#dcfce7'"
                      [style.color]="b.isBoarded ? '#991b1b' : '#166534'"
                      (click)="toggleBoarding(b)"
                    >
                      {{b.isBoarded ? 'Undo' : 'Board'}}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="algo-info">
          <strong>ℹ️ Optimal Boarding Strategy:</strong> Passengers are sequenced from rear seats (Rows 15-1) to front seats to minimize aisle blocking time.
        </div>
      </div>
    </div>
  `,
    styles: [`
    .table-container { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { font-weight: 600; color: #64748b; background: #f8fafc; }
    
    .status-badge { padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }
    .status-badge.boarded { background: #dcfce7; color: #166534; }
    .status-badge.pending { background: #fee2e2; color: #991b1b; }

    .action-btn {
      padding: 0.5rem 1rem; border-radius: 6px; border: none; cursor: pointer;
      font-size: 0.875rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.5rem;
    }
    .btn-call { background: #eff6ff; color: #2563eb; text-decoration: none; }
    
    .algo-info {
      margin-top: 1.5rem; background: #e0f2fe; padding: 1rem; border-radius: 8px; font-size: 0.9rem;
    }
  `]
})
export class ConductorScreenComponent implements OnInit {
    date: string = new Date().toISOString().split('T')[0];
    sequence: (Booking & { sequenceNo: number })[] = [];

    constructor(
        private bookingService: BookingService,
        private algorithmService: AlgorithmService
    ) { }

    ngOnInit() {
        this.bookingService.bookings$.subscribe(() => {
            this.loadData();
        });
    }

    loadData() {
        const allBookings = this.bookingService.getBookings();
        const dateBookings = allBookings.filter(b => b.travelDate === this.date);
        this.sequence = this.algorithmService.getOptimalBoardingSequence(dateBookings);
    }

    toggleBoarding(b: Booking) {
        this.bookingService.updateBookingStatus(b.id, !b.isBoarded);
    }

    cancelTicket(id: string) {
        if (confirm('Are you sure you want to cancel this ticket?')) {
            this.bookingService.cancelBooking(id);
            this.loadData();
        }
    }
}
