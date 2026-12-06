import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('AppComponent & Routing', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();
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
    expect(footerLinks).toEqual([
      'Portfolio',
      'Resume',
      'bathen3d.com',
      'benbathen274@gmail.com'
    ]);
  });

  it('navigates across default, introduction, resume, and wildcard routes', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    fixture.detectChanges();
    expect(router.url).toBe('/introduction');
    expect(fixture.nativeElement.querySelector('app-introduction')).toBeTruthy();

    await router.navigateByUrl('/resume');
    fixture.detectChanges();
    expect(router.url).toBe('/resume');
    expect(fixture.nativeElement.querySelector('app-resume')).toBeTruthy();

    await router.navigateByUrl('/non-existent-route');
    fixture.detectChanges();
    expect(router.url).toBe('/introduction');
  });

  it('exports application config with router and global error listener providers', () => {
    expect(appConfig.providers).toBeDefined();
    expect(appConfig.providers.length).toBeGreaterThanOrEqual(2);
  });
});
