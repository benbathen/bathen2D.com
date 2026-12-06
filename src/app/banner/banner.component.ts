import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'banner',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './banner.component.html',
  styleUrl: './banner.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BannerComponent {
  private readonly router = inject(Router);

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
