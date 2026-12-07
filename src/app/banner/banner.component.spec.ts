import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Component } from '@angular/core';
import { BannerComponent } from './banner.component';

@Component({ template: '<div id="selected-work">Work</div>' })
class DummyIntroComponent {}

@Component({ template: '<div>Resume</div>' })
class DummyResumeComponent {}

describe('BannerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BannerComponent],
      providers: [
        provideRouter([
          { path: 'introduction', component: DummyIntroComponent },
          { path: 'resume', component: DummyResumeComponent },
          { path: 'contact', component: DummyResumeComponent }
        ])
      ]
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders brand wordmark with 3D logo, primary nav tabs including Contact, and 3D Archive CTA without personal email', () => {
    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-logo-3d')).toBeTruthy();
    expect(el.querySelector('.brand-wordmark')?.textContent).toContain('Ben Bathen');

    const navTexts = Array.from(el.querySelectorAll('.primary-nav .nav-link')).map((a) =>
      a.textContent?.trim()
    );
    expect(navTexts).toEqual(['Overview', 'Selected Work', 'Resume', 'Contact']);
    expect(el.querySelector('.header-cta')?.getAttribute('href')).toBe('https://www.bathen3d.com');
    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('updates brandHovered signal on mouseenter and mouseleave and closes menu on brand click', () => {
    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const brand = fixture.nativeElement.querySelector('.brand-wordmark') as HTMLAnchorElement;
    expect(fixture.componentInstance.brandHovered()).toBe(false);

    brand.dispatchEvent(new MouseEvent('mouseenter'));
    expect(fixture.componentInstance.brandHovered()).toBe(true);

    brand.dispatchEvent(new MouseEvent('mouseleave'));
    expect(fixture.componentInstance.brandHovered()).toBe(false);

    fixture.componentInstance.toggleMenu();
    brand.click();
    expect(fixture.componentInstance.menuOpen()).toBe(false);
  });

  it('toggles mobile navigation drawer, handles all mobile link clicks, and closes on Escape or wide resize', () => {
    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const toggleBtn = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;

    expect(comp.menuOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('#mobile-nav-drawer')).toBeNull();

    // Open mobile drawer and click each mobile nav link to verify closeMenu / goToWork bindings
    const clickDrawerLink = (index: number) => {
      toggleBtn.click();
      fixture.detectChanges();
      expect(comp.menuOpen()).toBe(true);
      const links = fixture.nativeElement.querySelectorAll(
        '#mobile-nav-drawer a'
      ) as NodeListOf<HTMLAnchorElement>;
      const link = links[index];
      link.addEventListener('click', (e) => e.preventDefault(), { once: true });
      link.click();
      fixture.detectChanges();
      expect(comp.menuOpen()).toBe(false);
    };

    clickDrawerLink(0); // Overview
    clickDrawerLink(1); // Selected Work
    clickDrawerLink(2); // Resume
    clickDrawerLink(3); // Contact
    clickDrawerLink(4); // 3D Archive

    // Narrow resize keeps menu open; desktop resize closes it
    toggleBtn.click();
    fixture.detectChanges();
    Object.defineProperty(window, 'innerWidth', { value: 600, configurable: true });
    window.dispatchEvent(new Event('resize'));
    expect(comp.menuOpen()).toBe(true);

    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    window.dispatchEvent(new Event('resize'));
    expect(comp.menuOpen()).toBe(false);

    // Reopen and close via Escape key
    comp.toggleMenu();
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(comp.menuOpen()).toBe(false);
  });

  it('scrolls to #selected-work when desktop Selected Work nav link is clicked on /introduction', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/introduction');

    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const target = document.createElement('section');
    target.id = 'selected-work';
    target.scrollIntoView = vi.fn();
    document.body.appendChild(target);

    try {
      const workLink = fixture.nativeElement.querySelector(
        '.primary-nav a[href="#selected-work"]'
      ) as HTMLAnchorElement;
      workLink.click();

      expect(target.scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'start'
      });
    } finally {
      target.remove();
    }
  });

  it('handles goToWork gracefully when #selected-work does not exist', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/introduction');

    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const event = new MouseEvent('click', { cancelable: true });
    expect(() => fixture.componentInstance.goToWork(event)).not.toThrow();
    expect(event.defaultPrevented).toBe(true);
  });

  it('navigates from /resume to /introduction and scrolls to #selected-work', async () => {
    vi.useFakeTimers();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/resume');

    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const target = document.createElement('section');
    target.id = 'selected-work';
    target.scrollIntoView = vi.fn();
    document.body.appendChild(target);

    try {
      fixture.componentInstance.toggleMenu();
      const event = new MouseEvent('click', { cancelable: true });
      fixture.componentInstance.goToWork(event);

      expect(fixture.componentInstance.menuOpen()).toBe(false);
      await vi.runAllTimersAsync();

      expect(router.url).toBe('/introduction');
      expect(target.scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'start'
      });
    } finally {
      target.remove();
    }
  });

  it('navigates from /resume to /introduction safely even if #selected-work is absent', async () => {
    vi.useFakeTimers();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/resume');

    const fixture = TestBed.createComponent(BannerComponent);
    fixture.detectChanges();

    const event = new MouseEvent('click', { cancelable: true });
    fixture.componentInstance.goToWork(event);
    await vi.runAllTimersAsync();

    expect(router.url).toBe('/introduction');
  });
});
