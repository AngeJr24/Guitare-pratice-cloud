import { __decorate } from "tslib";
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
let ForgotPasswordPageComponent = class ForgotPasswordPageComponent {
    auth = inject(AuthService);
    sending = signal(false);
    message = signal('');
    error = signal('');
    email = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
    });
    form = new FormGroup({ email: this.email });
    submit() {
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
            error: (error) => {
                console.error('[ForgotPasswordPage] Demande impossible', error);
                this.error.set(error.error?.message ?? 'Impossible de traiter la demande pour le moment.');
                this.sending.set(false);
            },
        });
    }
};
ForgotPasswordPageComponent = __decorate([
    Component({
        imports: [ReactiveFormsModule, RouterLink],
        templateUrl: './forgot-password-page.html',
        styleUrl: './forgot-password-page.css',
    })
], ForgotPasswordPageComponent);
export { ForgotPasswordPageComponent };
