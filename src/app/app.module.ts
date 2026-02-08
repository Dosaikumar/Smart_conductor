import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { BookingScreenComponent } from './components/booking-screen/booking-screen.component';
import { ConductorScreenComponent } from './components/conductor-screen/conductor-screen.component';
import { BookingService } from './services/booking.service';
import { AlgorithmService } from './services/algorithm.service';

@NgModule({
  declarations: [
    AppComponent,
    BookingScreenComponent,
    ConductorScreenComponent
  ],
  imports: [
    BrowserModule,
    FormsModule
  ],
  providers: [
    BookingService,
    AlgorithmService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
