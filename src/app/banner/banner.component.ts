import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Logo3d } from '../logo-3d/logo-3d';

@Component({
  selector: 'banner',
  imports: [RouterLink, RouterLinkActive, Logo3d],
  templateUrl: './banner.component.html',
  styleUrl: './banner.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BannerComponent {
  private readonly router = inject(Router);
  readonly brandHovered = signal<boolean>(false);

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
