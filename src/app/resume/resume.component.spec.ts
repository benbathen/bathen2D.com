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

  it('renders Benjamin Bathen contact info and PDF download action', () => {
    const fixture = TestBed.createComponent(ResumeComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.resume-name')?.textContent?.trim()).toBe('Benjamin Bathen');
    expect(el.querySelector('a[href="tel:+16694009351"]')).toBeTruthy();
    expect(el.querySelector('a[href="mailto:benbathen274@gmail.com"]')).toBeTruthy();

    const downloadLink = el.querySelector<HTMLAnchorElement>('a.btn-primary');
    expect(downloadLink?.getAttribute('href')).toBe('assets/Ben_Bathen_Resume_FrontEnd.pdf');
    expect(downloadLink?.getAttribute('download')).toBe('Ben_Bathen_Resume_FrontEnd.pdf');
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
