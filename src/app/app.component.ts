import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BannerComponent } from './banner/banner.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, BannerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  readonly title = 'bathen2D';
  readonly routeTransitionTick = signal<number>(0);

  private hasActivatedInitialRoute = false;

  onRouteActivate(): void {
    if (!this.hasActivatedInitialRoute) {
      this.hasActivatedInitialRoute = true;
      return;
    }

    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      return;
    }

    this.routeTransitionTick.update((tick) => tick + 1);
  }
}
