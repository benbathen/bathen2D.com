import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IntroductionComponent } from './introduction.component';

describe('IntroductionComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IntroductionComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders hero section and all four portfolio case studies by default', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;

    expect(comp.activeFilter()).toBe('all');
    expect(comp.filteredProjects().length).toBe(4);
    expect(el.querySelector('.hero-title')?.textContent).toContain('Ben Bathen');
    expect(el.querySelectorAll('.case-spread').length).toBe(4);
  });

  it('filters case studies via UI filter tab buttons and resets back to All Work', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const filterButtons = fixture.nativeElement.querySelectorAll(
      '.filter-bar .filter-btn'
    ) as NodeListOf<HTMLButtonElement>;

    // Click Google filter tab (index 2: All Work, Halliburton, Google)
    filterButtons[2].click();
    fixture.detectChanges();
    expect(comp.filteredProjects().map((p) => p.id)).toEqual(['google']);
    expect(fixture.nativeElement.querySelectorAll('.case-spread').length).toBe(1);

    // Click All Work tab (index 0)
    filterButtons[0].click();
    fixture.detectChanges();
    expect(comp.filteredProjects().length).toBe(4);
  });

  it('applies Ockham razor curation and toggles full plates via the UI button', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const halliburton = comp.projects.find((p) => p.id === 'halliburton')!;
    const its = comp.projects.find((p) => p.id === 'its')!;

    expect(comp.hasHiddenPlates(halliburton)).toBe(false);
    expect(comp.visibleImages(halliburton).length).toBe(3);
    expect(comp.hasHiddenPlates(its)).toBe(true);
    expect(comp.visibleImages(its).length).toBe(4);

    // Click the first curate toggle button (ITS Logistics)
    const toggleBtn = fixture.nativeElement.querySelector('.curate-toggle') as HTMLButtonElement;
    expect(toggleBtn.textContent).toContain('Show all 9 plates');

    toggleBtn.click();
    fixture.detectChanges();
    expect(comp.isProjectExpanded('its')).toBe(true);
    expect(comp.visibleImages(its).length).toBe(9);
    expect(toggleBtn.textContent).toContain('Show curated 4');

    toggleBtn.click();
    fixture.detectChanges();
    expect(comp.isProjectExpanded('its')).toBe(false);
    expect(comp.visibleImages(its).length).toBe(4);
  });

  it('formats single-digit and double-digit figure numbers', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    const comp = fixture.componentInstance;

    expect(comp.formatFigure(0)).toBe('Fig. 01');
    expect(comp.formatFigure(8)).toBe('Fig. 09');
    expect(comp.formatFigure(9)).toBe('Fig. 10');
  });

  it('scrolls to #selected-work when Explore Selected Work button is clicked and handles missing element', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    fixture.detectChanges();

    const workSection = fixture.nativeElement.querySelector('#selected-work') as HTMLElement;
    workSection.scrollIntoView = vi.fn();

    const getByIdSpy = vi.spyOn(document, 'getElementById').mockReturnValue(workSection);
    const ctaButton = fixture.nativeElement.querySelector(
      '.hero-actions .btn-primary'
    ) as HTMLButtonElement;
    ctaButton.click();

    expect(workSection.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start'
    });

    getByIdSpy.mockReturnValue(null);
    expect(() => fixture.componentInstance.scrollToWork()).not.toThrow();
  });

  it('handles DOM image error events on portrait, client logos, and gallery tiles', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const portraitImg = el.querySelector('.portrait-img') as HTMLImageElement;
    const clientLogo = el.querySelector('.client-logo') as HTMLImageElement;
    const tileImg = el.querySelector('.tile-img') as HTMLImageElement;

    portraitImg.dispatchEvent(new Event('error'));
    clientLogo.dispatchEvent(new Event('error'));
    tileImg.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.hasImageFailed('assets/images/Ben_Bathen.jpg')).toBe(true);
    expect(comp.hasImageFailed(comp.projects[0].logoSrc)).toBe(true);
    expect(comp.hasImageFailed(comp.projects[0].images[0].src)).toBe(true);
    expect(el.querySelectorAll('.media-fallback').length).toBeGreaterThanOrEqual(2);
  });

  it('opens lightbox via plate tile click, navigates via Prev/Next/thumbs/keys, and closes via button or backdrop', () => {
    const fixture = TestBed.createComponent(IntroductionComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;

    // No-op when modal is closed
    expect(comp.currentModalImage()).toBeNull();
    comp.stepImage(1);
    comp.handleKeydown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(comp.modalVisible()).toBe(false);

    // Open ITS Logistics (9 images) via DOM tile click to test single & double-digit thumb formatting
    comp.setFilter('its');
    fixture.detectChanges();
    const firstTile = el.querySelector('.media-tile') as HTMLButtonElement;
    firstTile.click();
    fixture.detectChanges();

    expect(comp.modalVisible()).toBe(true);
    expect(comp.activeProject()?.id).toBe('its');
    expect(comp.activeImageIndex()).toBe(0);

    // Click inside dialog should not close modal
    const dialog = el.querySelector('.lightbox-dialog') as HTMLElement;
    dialog.click();
    fixture.detectChanges();
    expect(comp.modalVisible()).toBe(true);

    // Click Next and Prev buttons in lightbox topbar
    const prevBtn = el.querySelector('button[aria-label="Previous image"]') as HTMLButtonElement;
    const nextBtn = el.querySelector('button[aria-label="Next image"]') as HTMLButtonElement;

    nextBtn.click();
    fixture.detectChanges();
    expect(comp.activeImageIndex()).toBe(1);

    prevBtn.click();
    fixture.detectChanges();
    expect(comp.activeImageIndex()).toBe(0);

    // Click thumbnail button in strip
    const thumbs = el.querySelectorAll('.lightbox-thumb') as NodeListOf<HTMLButtonElement>;
    expect(thumbs.length).toBe(9);
    thumbs[4].click();
    fixture.detectChanges();
    expect(comp.activeImageIndex()).toBe(4);

    // Direct call without event
    comp.selectModalImage(0);
    expect(comp.activeImageIndex()).toBe(0);

    // Keyboard navigation
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(comp.activeImageIndex()).toBe(8);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(comp.activeImageIndex()).toBe(0);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(comp.modalVisible()).toBe(true);

    // Close via Close button
    const closeBtn = el.querySelector('.lightbox-close') as HTMLButtonElement;
    closeBtn.click();
    fixture.detectChanges();
    expect(comp.modalVisible()).toBe(false);

    // Reopen and close via backdrop click
    firstTile.click();
    fixture.detectChanges();
    const backdrop = el.querySelector('.lightbox-backdrop') as HTMLElement;
    backdrop.click();
    fixture.detectChanges();
    expect(comp.modalVisible()).toBe(false);

    // Reopen and close via Escape key
    firstTile.click();
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(comp.modalVisible()).toBe(false);
  });
});
