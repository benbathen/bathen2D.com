import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

export type ContactStatus = 'idle' | 'submitting' | 'sent' | 'error';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
// Public client-side Web3Forms form ID (keeps recipient email completely off the client)
const WEB3FORMS_ACCESS_KEY = '65903b7e-0cd9-42af-9c69-a39007fd99f4';

interface Web3FormsResponse {
  success: boolean;
  message?: string;
}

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

    const formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('from_name', 'Bathen2D Portfolio Contact');
    formData.append('name', name.trim());
    formData.append('email', email.trim());
    formData.append('subject', `Portfolio Inquiry: ${subject.trim()}`);
    formData.append('message', message.trim());
    formData.append('botcheck', '');

    this.http.post<Web3FormsResponse>(WEB3FORMS_ENDPOINT, formData).subscribe({
      next: (res) => {
        if (res.success) {
          this.submittedName.set(name.trim());
          this.status.set('sent');
          this.form.reset();
        } else {
          this.status.set('error');
          this.errorMessage.set(
            res.message || 'Your message could not be delivered right now. Please try again.'
          );
        }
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
