import { __decorate } from "tslib";
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
let LoginPageComponent = class LoginPageComponent {
    auth = inject(AuthService);
    router = inject(Router);
    error = signal('');
    form = new FormGroup({
        email: new FormControl('demo@example.com', {
            nonNullable: true,
            validators: [Validators.required, Validators.email],
        }),
        password: new FormControl('Demo1234!', {
            nonNullable: true,
            validators: [Validators.required],
        }),
    });
    submit() {
        const values = this.form.getRawValue();
        this.auth.login(values.email, values.password).subscribe({
            next: () => {
                console.debug('[LoginPage] Connexion réussie');
                void this.router.navigateByUrl('/community');
            },
            error: (error) => {
                console.error('[LoginPage] Échec de connexion', error);
                this.error.set(error.error?.message ?? 'Erreur de connexion');
            },
        });
    }
};
LoginPageComponent = __decorate([
    Component({
        imports: [ReactiveFormsModule, RouterLink],
        templateUrl: './login-page.html',
        styleUrl: './login-page.css',
    })
], LoginPageComponent);
export { LoginPageComponent };
