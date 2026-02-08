import { Injectable } from '@angular/core';
import { Booking } from './booking.service';

@Injectable({
    providedIn: 'root'
})
export class AlgorithmService {

    constructor() { }

    getOptimalBoardingSequence(bookings: Booking[]): (Booking & { sequenceNo: number })[] {
        // Clone to avoid mutation
        const sorted = [...bookings];

        // Helper: Parse column and row from seat ID "A1", "C15"
        const getRow = (seat: string) => parseInt(seat.slice(1), 10);

        // Helper: Get max depth (deepest row) for a booking
        // FIX: Use Math.min because a group blocks the aisle at its *shallowest* point.
        const getBookingDepth = (seats: string[]) => {
            if (!seats || seats.length === 0) return 0;
            return Math.min(...seats.map(getRow));
        };

        // Sort Descending by Depth (Farthest row first)
        // Deepest row (e.g. 15) boards first
        sorted.sort((a, b) => {
            const depthA = getBookingDepth(a.seats);
            const depthB = getBookingDepth(b.seats);
            return depthB - depthA;
        });

        return sorted.map((b, index) => ({
            ...b,
            sequenceNo: index + 1
        }));
    }
}
