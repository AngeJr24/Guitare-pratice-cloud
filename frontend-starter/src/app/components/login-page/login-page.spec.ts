import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../shared/services/auth.service';
import { LoginPageComponent } from './login-page';

describe('LoginPageComponent', () => {
  it('toggles password visibility without changing the entered password', () => {
    const injector = Injector.create({
      providers: [
        { provide: AuthService, useValue: {} },
        { provide: Router, useValue: {} },
      ],
    });
    const component = runInInjectionContext(
      injector,
      () => new LoginPageComponent(),
    );
    component.form.controls.password.setValue('Secret123!');

    expect(component.passwordVisible()).toBe(false);
    component.togglePasswordVisibility();
    expect(component.passwordVisible()).toBe(true);
    expect(component.form.controls.password.value).toBe('Secret123!');
    component.togglePasswordVisibility();
    expect(component.passwordVisible()).toBe(false);
    injector.destroy();
  });
});
