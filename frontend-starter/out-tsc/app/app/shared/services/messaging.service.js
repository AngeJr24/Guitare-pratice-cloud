import { __decorate } from "tslib";
import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
let MessagingService = class MessagingService {
    http = inject(HttpClient);
    totalUnread = signal(0);
    unreadBySender = signal({});
    unreadError = signal(null);
    members() {
        return this.http.get('/api/users');
    }
    conversation(userId) {
        return this.http.get(`/api/messages/${userId}`);
    }
    refreshUnreadCounts() {
        return this.http.get('/api/messages/unread-counts').pipe(tap((counts) => {
            this.totalUnread.set(counts.total);
            this.unreadError.set(null);
            this.unreadBySender.set(Object.fromEntries(counts.bySender.map(({ senderId, count }) => [senderId, count])));
        }), tap({
            error: (error) => {
                console.error('[MessagingService] Compteurs non lus indisponibles', error);
                this.unreadError.set('Notifications indisponibles. Redémarrez le backend puis actualisez la page.');
            },
        }));
    }
    unreadCount(senderId) {
        return this.unreadBySender()[senderId] ?? 0;
    }
    clearUnreadCounts() {
        this.totalUnread.set(0);
        this.unreadBySender.set({});
        this.unreadError.set(null);
    }
    send(userId, content) {
        return this.http.post(`/api/messages/${userId}`, { content });
    }
};
MessagingService = __decorate([
    Injectable({ providedIn: 'root' })
], MessagingService);
export { MessagingService };
