# Bus Ticket Booking System (Angular 14)

A premium "SmartBus" demo application built for bus conductors to manage bookings and optimize passenger boarding sequences, now built with **Angular 14**.

## 🚀 Features

### **Screen 1: Booking & Management**
- Interactive Seat Map (60 seats).
- Validation: Max 6 seats, No double bookings.
- Modal Confirmation.

### **Screen 2: Intelligent Boarding**
- **Optimal Boarding Algorithm**: Rear-to-Front boarding sequence to minimize blocking.
- Real-time Boarding Status tracking.

## 🛠️ Project Setup

### Prerequisites
- Node.js & npm.
- Angular CLI (Optional, project includes scripts).

### Installation & Run
1. Open terminal in project folder:
   ```bash
   cd "Bus-booking app"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Angular Development Server:
   ```bash
   npm start
   ```
   *Note: This runs `ng serve`.*
4. Open `http://localhost:4200` in your browser.

## 🧠 Algorithm Logic
**"Far-to-Near" Strategy**:
- Sorts bookings based on the *deepest* row number.
- Passenger at Row 15 boards before Row 1.
- Logic residing in `src/app/services/algorithm.service.ts`.
