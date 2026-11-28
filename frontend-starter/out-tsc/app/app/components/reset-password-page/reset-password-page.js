import { __decorate } from "tslib";
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
let ResetPasswordPageComponent = class ResetPasswordPageComponent {
    auth = inject(AuthService);
    route = inject(ActivatedRoute);
    router = inject(Router);
    token = this.route.snapshot.queryParamMap.get('token') ?? '';
    saving = signal(false);
    message = signal('');
    error = signal('');
    password = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8), Validators.maxLength(128)],
    });
    confirmation = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });
    form = new FormGroup({
        password: this.password,
        confirmation: this.confirmation,
    });
    submit() {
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
            error: (error) => {
                console.error('[ResetPasswordPage] Modification impossible', error);
                this.error.set(error.error?.message ?? 'Impossible de modifier le mot de passe.');
                this.saving.set(false);
            },
        });
    }
};
ResetPasswordPageComponent = __decorate([
    Component({
        imports: [ReactiveFormsModule, RouterLink],
        templateUrl: './reset-password-page.html',
        styleUrl: './reset-password-page.css',
    })
], ResetPasswordPageComponent);
export { ResetPasswordPageComponent };
