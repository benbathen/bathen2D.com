import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

export type ContactStatus = 'idle' | 'submitting' | 'sent' | 'error';

const CONTACT_ENDPOINT = 'https://formsubmit.co/ajax/benbathen274@gmail.com';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.sass',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Contact {
  private readonly http = inject(HttpClient);

  readonly status = signal<ContactStatus>('idle');
  readonly errorMessage = signal<string>('');
  readonly submittedName = signal<string>('');

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(160)]
    }),
    subject: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(140)]
    }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(3000)]
    }),
    website: new FormControl('', { nonNullable: true })
  });

  hasError(field: 'name' | 'email' | 'subject' | 'message'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  getErrorText(field: 'name' | 'email' | 'subject' | 'message'): string {
    const errors = this.form.controls[field].errors;
    if (!errors) {
      return '';
    }
    if (errors['required']) {
      return 'This field is required.';
    }
    if (errors['email']) {
      return 'Please enter a valid email address.';
    }
    if (errors['minlength']) {
      const req = errors['minlength'].requiredLength as number;
      return `Please enter at least ${req} characters.`;
    }
    if (errors['maxlength']) {
      const max = errors['maxlength'].requiredLength as number;
      return `Please keep this under ${max} characters.`;
    }
    return 'Please check this field.';
  }

  onSubmit(): void {
    if (this.status() === 'submitting') {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, subject, message, website } = this.form.getRawValue();

    // Silently ignore automated bot submissions that fill the hidden honeypot
    if (website.trim().length > 0) {
      this.submittedName.set(name.trim());
      this.status.set('sent');
      this.form.reset();
      return;
    }

    this.status.set('submitting');
    this.errorMessage.set('');

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json'
    });

    const payload = {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      _subject: `Portfolio Inquiry: ${subject.trim()}`,
      _template: 'table',
      _captcha: 'false',
      _honey: ''
    };

    this.http.post<{ success?: string | boolean; message?: string }>(CONTACT_ENDPOINT, payload, { headers }).subscribe({
      next: () => {
        this.submittedName.set(name.trim());
        this.status.set('sent');
        this.form.reset();
      },
      error: () => {
        this.status.set('error');
        this.errorMessage.set(
          'Your message could not be delivered right now. Please try again in a moment.'
        );
      }
    });
  }

  resetForm(): void {
    this.status.set('idle');
    this.errorMessage.set('');
    this.submittedName.set('');
    this.form.reset();
  }
}
