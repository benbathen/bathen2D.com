import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ResumeComponent } from './resume.component';

describe('ResumeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumeComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Benjamin Bathen header without personal phone, email, or geographic location and supports Print / Save PDF', () => {
    const fixture = TestBed.createComponent(ResumeComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const text = el.textContent ?? '';

    expect(el.querySelector('.resume-name')?.textContent?.trim()).toBe('Benjamin Bathen');
    expect(el.querySelector('a[href^="tel:"]')).toBeNull();
    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(text).not.toContain('669');
    expect(text).not.toContain('benbathen274');
    expect(text).not.toContain('ben@benbathen.com');
    expect(text).not.toContain('Santa Clara');
    expect(text).not.toContain('Sunnyvale');

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    const printBtn = el.querySelector<HTMLButtonElement>('button.btn-primary');
    expect(printBtn?.textContent?.trim()).toBe('Print / Save PDF');
    printBtn?.click();
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('includes prescriptionscreen.com external link and all key resume sections', () => {
    const fixture = TestBed.createComponent(ResumeComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const rxLink = el.querySelector<HTMLAnchorElement>('a.job-link');
    expect(rxLink?.textContent?.trim()).toBe('prescriptionscreen.com');
    expect(rxLink?.getAttribute('href')).toBe('https://prescriptionscreen.com');
    expect(rxLink?.getAttribute('target')).toBe('_blank');

    const sectionTitles = Array.from(
      el.querySelectorAll('.section-label, .boxout-heading')
    ).map((h) => h.textContent?.trim());

    expect(sectionTitles).toEqual([
      'Summary',
      'Technical Skills',
      'Professional Experience',
      'Earlier Java Experience',
      'Additional Technical Background',
      'Education'
    ]);
  });

  it('provides directional folio navigation back to portfolio', () => {
    const fixture = TestBed.createComponent(ResumeComponent);
    fixture.detectChanges();

    const folioLink = fixture.nativeElement.querySelector('.folio-nav a.folio-link');
    expect(folioLink?.textContent).toContain('Return to Selected Work');
  });
});
