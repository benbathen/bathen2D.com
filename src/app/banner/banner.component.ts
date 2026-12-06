import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Logo3d } from '../logo-3d/logo-3d';

@Component({
  selector: 'banner',
  imports: [RouterLink, RouterLinkActive, Logo3d],
  templateUrl: './banner.component.html',
  styleUrl: './banner.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeMenu()',
    '(window:resize)': 'onResize()'
  }
})
export class BannerComponent {
  private readonly router = inject(Router);
  readonly brandHovered = signal<boolean>(false);
  readonly menuOpen = signal<boolean>(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  onResize(): void {
    if (typeof window !== 'undefined' && window.innerWidth >= 800 && this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }

  goToWork(event: Event): void {
    event.preventDefault();
    this.closeMenu();
    if (this.router.url.startsWith('/introduction')) {
      const target = document.getElementById('selected-work');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      this.router.navigate(['/introduction']).then(() => {
        setTimeout(() => {
          const target = document.getElementById('selected-work');
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      });
    }
  }
}
