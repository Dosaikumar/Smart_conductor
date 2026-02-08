import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Booking {
    id: string;
    travelDate: string;
    mobile: string;
    seats: string[];
    isBoarded: boolean;
    createdAt: number;
}

@Injectable({
    providedIn: 'root'
})
export class BookingService {
    private readonly STORAGE_KEY = 'bus_bookings_data';
    private bookingsSubject = new BehaviorSubject<Booking[]>([]);
    public bookings$ = this.bookingsSubject.asObservable();

    constructor() {
        this.loadBookings();
    }

    private loadBookings() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (data) {
            this.bookingsSubject.next(JSON.parse(data));
        }
    }

    getBookings(): Booking[] {
        return this.bookingsSubject.value;
    }

    getOccupiedSeats(date: string): string[] {
        return this.bookingsSubject.value
            .filter(b => b.travelDate === date)
            .flatMap(b => b.seats);
    }

    addBooking(booking: Booking) {
        const current = this.bookingsSubject.value;
        const updated = [...current, booking];
        this.bookingsSubject.next(updated);
        this.saveToStorage(updated);
    }

    updateBookingStatus(id: string, isBoarded: boolean) {
        const current = this.bookingsSubject.value;
        const index = current.findIndex(b => b.id === id);
        if (index !== -1) {
            const updated = [...current];
            updated[index] = { ...updated[index], isBoarded };
            this.bookingsSubject.next(updated);
            this.saveToStorage(updated);
        }
    }

    private saveToStorage(bookings: Booking[]) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(bookings));
    }

    cancelBooking(id: string) {
        const current = this.bookingsSubject.value;
        const updated = current.filter(b => b.id !== id);
        this.bookingsSubject.next(updated);
        this.saveToStorage(updated);
    }

    validateBooking(date: string, mobile: string, selectedSeats: string[]): { valid: boolean, message?: string } {
        if (selectedSeats.length === 0) return { valid: false, message: "No seats selected." };

        const dateBookings = this.bookingsSubject.value.filter(b => b.travelDate === date);

        // Check 1: Availability
        const allOccupied = dateBookings.flatMap(b => b.seats);
        const isConflict = selectedSeats.some(s => allOccupied.includes(s));
        if (isConflict) return { valid: false, message: "One or more seats are already booked." };

        // Check 2: Max 6 seats
        const userSeats = dateBookings
            .filter(b => b.mobile === mobile)
            .flatMap(b => b.seats);

        if (userSeats.length + selectedSeats.length > 6) {
            return { valid: false, message: "Maximum 6 seats allowed per mobile number per day." };
        }

        return { valid: true };
    }
}
