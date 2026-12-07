import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Contact } from './contact';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

describe('Contact', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders contact form without displaying Ben Bathen email address in the DOM', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const text = el.textContent ?? '';

    expect(el.querySelector('.contact-title')?.textContent?.trim()).toBe('Contact Ben Bathen');
    expect(el.querySelector('#contact-name')).toBeTruthy();
    expect(el.querySelector('#contact-email')).toBeTruthy();
    expect(el.querySelector('#contact-subject')).toBeTruthy();
    expect(el.querySelector('#contact-message')).toBeTruthy();
    expect(text).not.toContain('benbathen274@gmail.com');
    expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('validates required, email, minlength, maxlength, and generic error messages without sending HTTP requests', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;

    formEl.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(comp.hasError('name')).toBe(true);
    expect(comp.getErrorText('name')).toBe('This field is required.');
    expect(comp.hasError('email')).toBe(true);
    expect(comp.hasError('subject')).toBe(true);
    expect(comp.hasError('message')).toBe(true);

    comp.form.controls.name.setValue('A');
    comp.form.controls.email.setValue('not-an-email');
    comp.form.controls.subject.setValue('x'.repeat(150));
    comp.form.controls.message.setValue('Valid message with enough length.');
    fixture.detectChanges();

    expect(comp.getErrorText('name')).toContain('at least 2 characters');
    expect(comp.getErrorText('email')).toBe('Please enter a valid email address.');
    expect(comp.getErrorText('subject')).toContain('under 140 characters');
    expect(comp.getErrorText('message')).toBe('');

    comp.form.controls.subject.setErrors({ custom: true });
    expect(comp.getErrorText('subject')).toBe('Please check this field.');

    httpMock.expectNone(WEB3FORMS_ENDPOINT);
  });

  it('submits valid inquiry to Web3Forms via FormData POST, shows confirmation, and resets cleanly', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.form.setValue({
      name: '  Alex Rivera  ',
      email: 'alex@example.com',
      subject: 'Frontend Role',
      message: 'We would love to discuss an Angular and Three.js contract.',
      website: ''
    });

    comp.onSubmit();
    fixture.detectChanges();
    expect(comp.status()).toBe('submitting');

    // Duplicate click while submitting is ignored
    comp.onSubmit();

    const req = httpMock.expectOne(WEB3FORMS_ENDPOINT);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBe(true);

    const body = req.request.body as FormData;
    expect(body.get('access_key')).toBe('65903b7e-0cd9-42af-9c69-a39007fd99f4');
    expect(body.get('name')).toBe('Alex Rivera');
    expect(body.get('email')).toBe('alex@example.com');
    expect(body.get('subject')).toBe('Portfolio Inquiry: Frontend Role');
    expect(body.get('message')).toBe(
      'We would love to discuss an Angular and Three.js contract.'
    );
    expect(body.get('botcheck')).toBe('');

    req.flush({ success: true, message: 'Email sent successfully!' });
    fixture.detectChanges();

    expect(comp.status()).toBe('sent');
    expect(comp.submittedName()).toBe('Alex Rivera');
    expect(fixture.nativeElement.querySelector('.confirm-title')?.textContent).toContain(
      'Thank you, Alex Rivera.'
    );

    const resetBtn = fixture.nativeElement.querySelector(
      '.confirm-actions .btn-primary'
    ) as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    expect(comp.status()).toBe('idle');
    expect(comp.submittedName()).toBe('');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });

  it('handles Web3Forms success:false API responses with custom or fallback error message', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.form.setValue({
      name: 'Jordan Lee',
      email: 'jordan@example.com',
      subject: 'Project Inquiry',
      message: 'Testing graceful handling when API returns success false.',
      website: ''
    });

    comp.onSubmit();
    const req1 = httpMock.expectOne(WEB3FORMS_ENDPOINT);
    req1.flush({ success: false, message: 'Rate limit exceeded.' });
    fixture.detectChanges();

    expect(comp.status()).toBe('error');
    expect(comp.errorMessage()).toBe('Rate limit exceeded.');

    // Fallback message when res.message is omitted
    comp.onSubmit();
    const req2 = httpMock.expectOne(WEB3FORMS_ENDPOINT);
    req2.flush({ success: false });
    fixture.detectChanges();

    expect(comp.status()).toBe('error');
    expect(comp.errorMessage()).toContain('could not be delivered');
  });

  it('handles HTTP network errors gracefully and displays alert message', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.form.setValue({
      name: 'Taylor Kim',
      email: 'taylor@example.com',
      subject: 'Consulting',
      message: 'Checking availability for an upcoming Angular project.',
      website: ''
    });

    comp.onSubmit();
    const req = httpMock.expectOne(WEB3FORMS_ENDPOINT);
    req.flush('Service Unavailable', { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();

    expect(comp.status()).toBe('error');
    expect(fixture.nativeElement.querySelector('.form-alert')?.textContent).toContain(
      'could not be delivered'
    );
  });

  it('silently drops bot submissions when the hidden honeypot field is populated', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.form.setValue({
      name: 'Spam Bot',
      email: 'bot@spam.example',
      subject: 'Buy links',
      message: 'Automated spam message filling every input on the page.',
      website: 'https://spam.example'
    });

    comp.onSubmit();
    fixture.detectChanges();

    expect(comp.status()).toBe('sent');
    httpMock.expectNone(WEB3FORMS_ENDPOINT);
  });
});
