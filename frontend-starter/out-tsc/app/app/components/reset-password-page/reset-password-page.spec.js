import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../shared/services/auth.service';
import { ResetPasswordPageComponent } from './reset-password-page';
describe('ResetPasswordPageComponent', () => {
    it('requires matching passwords before consuming the reset token', () => {
        const confirmPasswordReset = vi.fn(() => of({ message: 'Mot de passe modifié.' }));
        const navigate = vi.fn(() => Promise.resolve(true));
        const injector = Injector.create({
            providers: [
                {
                    provide: AuthService,
                    useValue: { confirmPasswordReset },
                },
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { queryParamMap: { get: () => 'reset-token' } } },
                },
                { provide: Router, useValue: { navigate } },
            ],
        });
        const component = runInInjectionContext(injector, () => new ResetPasswordPageComponent());
        component.password.setValue('NewPassword123!');
        component.confirmation.setValue('DifferentPassword123!');
        component.submit();
        expect(component.error()).toBe('Les deux mots de passe ne correspondent pas.');
        expect(confirmPasswordReset).not.toHaveBeenCalled();
        component.confirmation.setValue('NewPassword123!');
        component.submit();
        expect(confirmPasswordReset).toHaveBeenCalledWith('reset-token', 'NewPassword123!');
        expect(component.message()).toBe('Mot de passe modifié.');
        expect(navigate).toHaveBeenCalledWith([], {
            relativeTo: expect.anything(),
            queryParams: { token: null },
            replaceUrl: true,
        });
        injector.destroy();
    });
});
