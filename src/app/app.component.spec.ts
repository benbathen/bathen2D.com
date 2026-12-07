import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('AppComponent & Routing', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes), provideHttpClient()]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates the app shell with banner, main outlet, and footer links', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;

    expect(comp).toBeTruthy();
    expect(comp.title).toBe('bathen2D');
    expect(el.querySelector('banner')).toBeTruthy();
    expect(el.querySelector('main.site-main router-outlet')).toBeTruthy();

    const footerLinks = Array.from(el.querySelectorAll('.footer-links a')).map((a) =>
      a.textContent?.trim()
    );
    expect(footerLinks).toEqual(['Portfolio', 'Resume', 'Contact', 'bathen3d.com']);
    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('navigates across default, introduction, resume, contact, and wildcard routes with CSS route transitions', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    const comp = fixture.componentInstance;
    const stage = fixture.nativeElement.querySelector('.route-stage') as HTMLElement;

    // Initial route activation skips entrance animation
    await router.navigateByUrl('/');
    fixture.detectChanges();
    expect(router.url).toBe('/introduction');
    expect(fixture.nativeElement.querySelector('app-introduction')).toBeTruthy();
    expect(comp.routeTransitionTick()).toBe(0);
    expect(stage.classList.contains('route-enter-a')).toBe(false);
    expect(stage.classList.contains('route-enter-b')).toBe(false);

    // Navigating to /resume activates route-enter-a
    await router.navigateByUrl('/resume');
    fixture.detectChanges();
    expect(router.url).toBe('/resume');
    expect(fixture.nativeElement.querySelector('app-resume')).toBeTruthy();
    expect(comp.routeTransitionTick()).toBe(1);
    expect(stage.classList.contains('route-enter-a')).toBe(true);

    // Navigating to /contact activates route-enter-b
    await router.navigateByUrl('/contact');
    fixture.detectChanges();
    expect(router.url).toBe('/contact');
    expect(fixture.nativeElement.querySelector('app-contact')).toBeTruthy();
    expect(comp.routeTransitionTick()).toBe(2);
    expect(stage.classList.contains('route-enter-b')).toBe(true);

    // Navigating back via wildcard activates route-enter-a again
    await router.navigateByUrl('/non-existent-route');
    fixture.detectChanges();
    expect(router.url).toBe('/introduction');
    expect(comp.routeTransitionTick()).toBe(3);
    expect(stage.classList.contains('route-enter-a')).toBe(true);
  });

  it('defers to native View Transitions API when startViewTransition is available on document', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const comp = fixture.componentInstance;

    const hadProp = 'startViewTransition' in document;
    const originalDesc = Object.getOwnPropertyDescriptor(document, 'startViewTransition');

    Object.defineProperty(document, 'startViewTransition', {
      value: vi.fn(),
      configurable: true
    });

    try {
      comp.onRouteActivate(); // initial activation
      comp.onRouteActivate(); // subsequent activation handled by native View Transitions
      expect(comp.routeTransitionTick()).toBe(0);
    } finally {
      if (hadProp && originalDesc) {
        Object.defineProperty(document, 'startViewTransition', originalDesc);
      } else {
        delete (document as unknown as Record<string, unknown>)['startViewTransition'];
      }
    }
  });

  it('exports application config with router and global error listener providers', () => {
    expect(appConfig.providers).toBeDefined();
    expect(appConfig.providers.length).toBeGreaterThanOrEqual(2);
  });
});
