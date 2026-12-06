import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'banner',
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.sass']
})
export class BannerComponent {
  constructor(private router: Router) {}

  goToWork(event: Event): void {
    event.preventDefault();
    if (this.router.url.startsWith('/introduction')) {
      const target = document.getElementById('selected-work');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      this.router.navigate(['/introduction'], { fragment: 'selected-work' });
    }
  }
}
