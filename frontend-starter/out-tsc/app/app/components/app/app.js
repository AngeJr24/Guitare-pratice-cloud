import { __decorate } from "tslib";
import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { EMPTY, catchError, switchMap, timer } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { MessagingService } from '../../shared/services/messaging.service';
let AppComponent = class AppComponent {
    auth = inject(AuthService);
    messaging = inject(MessagingService);
    router = inject(Router);
    theme = signal(this.loadTheme());
    constructor() {
        this.auth.restoreSession();
        this.applyTheme(this.theme());
        effect((onCleanup) => {
            if (!this.auth.token()) {
                this.messaging.clearUnreadCounts();
                return;
            }
            const subscription = timer(0, 15000)
                .pipe(switchMap(() => this.messaging.refreshUnreadCounts().pipe(catchError(() => EMPTY))))
                .subscribe();
            onCleanup(() => subscription.unsubscribe());
        });
    }
    setTheme(theme) {
        this.theme.set(theme);
        this.applyTheme(theme);
    }
    loadTheme() {
        if (typeof window === 'undefined') {
            return 'dark';
        }
        const storedTheme = window.localStorage.getItem('gpc-theme');
        return storedTheme === 'light' || storedTheme === 'grey' ? storedTheme : 'dark';
    }
    applyTheme(theme) {
        if (typeof document === 'undefined') {
            return;
        }
        document.body.classList.remove('theme-dark', 'theme-light', 'theme-grey');
        document.body.classList.add(`theme-${theme}`);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem('gpc-theme', theme);
        }
    }
    logout() {
        this.auth.logout();
        void this.router.navigateByUrl('/login');
    }
};
AppComponent = __decorate([
    Component({
        selector: 'app-root',
        imports: [RouterLink, RouterOutlet],
        templateUrl: './app.html',
        styleUrl: './app.css',
    })
], AppComponent);
export { AppComponent };
