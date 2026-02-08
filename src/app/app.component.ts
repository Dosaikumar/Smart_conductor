import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  activeTab: 'booking' | 'conductor' = 'booking';

  setActiveTab(tab: 'booking' | 'conductor') {
    this.activeTab = tab;
  }
}
