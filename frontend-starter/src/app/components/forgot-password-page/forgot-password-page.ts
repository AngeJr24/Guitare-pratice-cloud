import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './forgot-password-page.html',
  styleUrl: './forgot-password-page.css',
})
export class ForgotPasswordPageComponent {
  private readonly auth = inject(AuthService);

  readonly sending = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  readonly form = new FormGroup({ email: this.email });

  submit(): void {
    this.email.setValue(this.email.value.trim());
    if (this.form.invalid || this.sending()) {
      this.form.markAllAsTouched();
      return;
    }

    this.sending.set(true);
    this.message.set('');
    this.error.set('');
    this.auth.requestPasswordReset(this.email.value).subscribe({
      next: (response) => {
        this.message.set(response.message);
        this.sending.set(false);
      },
      error: (error: { error?: { message?: string } }) => {
        console.error('[ForgotPasswordPage] Demande impossible', error);
        this.error.set(
          error.error?.message ?? 'Impossible de traiter la demande pour le moment.',
        );
        this.sending.set(false);
      },
    });
  }
}
