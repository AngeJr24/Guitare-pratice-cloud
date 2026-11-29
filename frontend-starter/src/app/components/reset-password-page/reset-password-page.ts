import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './reset-password-page.html',
  styleUrl: './reset-password-page.css',
})
export class ResetPasswordPageComponent {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';
  readonly saving = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly password = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(8), Validators.maxLength(128)],
  });
  readonly confirmation = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly form = new FormGroup({
    password: this.password,
    confirmation: this.confirmation,
  });

  submit(): void {
    if (!this.token) {
      this.error.set('Le lien est invalide ou incomplet. Demandez un nouveau lien.');
      return;
    }
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.password.value !== this.confirmation.value) {
      this.error.set('Les deux mots de passe ne correspondent pas.');
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.auth.confirmPasswordReset(this.token, this.password.value).subscribe({
      next: (response) => {
        this.message.set(response.message);
        this.saving.set(false);
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { token: null },
          replaceUrl: true,
        });
      },
      error: (error: { error?: { message?: string } }) => {
        console.error('[ResetPasswordPage] Modification impossible', error);
        this.error.set(
          error.error?.message ?? 'Impossible de modifier le mot de passe.',
        );
        this.saving.set(false);
      },
    });
  }
}
