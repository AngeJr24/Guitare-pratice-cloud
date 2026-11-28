import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../shared/services/auth.service';
import { ForgotPasswordPageComponent } from './forgot-password-page';
describe('ForgotPasswordPageComponent', () => {
    it('sends the entered email and displays the generic response', () => {
        const requestPasswordReset = vi.fn(() => of({ message: 'Si un compte est associé à cette adresse, un lien va être envoyé.' }));
        const injector = Injector.create({
            providers: [{
                    provide: AuthService,
                    useValue: { requestPasswordReset },
                }],
        });
        const component = runInInjectionContext(injector, () => new ForgotPasswordPageComponent());
        component.email.setValue(' member@example.com ');
        component.submit();
        expect(requestPasswordReset).toHaveBeenCalledWith('member@example.com');
        expect(component.message()).toContain('Si un compte est associé');
        expect(component.sending()).toBe(false);
        injector.destroy();
    });
});
