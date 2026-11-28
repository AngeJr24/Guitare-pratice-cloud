import { __decorate } from "tslib";
import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EMPTY, Subscription, catchError, switchMap, timer } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { MessagingService } from '../../shared/services/messaging.service';
function normalizeMemberName(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
export function filterMembersByName(members, search) {
    const query = normalizeMemberName(search.trim());
    return members.filter((member) => normalizeMemberName(member.name).includes(query));
}
let MessagesPageComponent = class MessagesPageComponent {
    service = inject(MessagingService);
    auth = inject(AuthService);
    members = signal([]);
    memberSearch = signal('');
    filteredMembers = computed(() => filterMembersByName(this.members(), this.memberSearch()));
    selectedMember = signal(null);
    messages = signal([]);
    avatarUrls = signal({});
    loadingMembers = signal(false);
    loadingConversation = signal(false);
    sending = signal(false);
    pageError = signal('');
    sendError = signal('');
    content = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(2000)],
    });
    form = new FormGroup({ content: this.content });
    currentUserId = () => this.auth.currentUser()?.id ?? '';
    avatarRequests = new Subscription();
    avatarLoading = new Set();
    constructor() {
        this.loadMembers();
        effect(() => {
            const user = this.auth.currentUser();
            if (user?.profilePhoto) {
                this.loadOwnPhoto(user.id);
            }
        });
        effect((onCleanup) => {
            const member = this.selectedMember();
            if (!member) {
                return;
            }
            const subscription = timer(15000, 15000)
                .pipe(switchMap(() => this.service.conversation(member.id).pipe(catchError((error) => {
                console.error('[MessagesPage] Actualisation impossible', error);
                return EMPTY;
            }))))
                .subscribe((conversation) => {
                this.messages.set(conversation.items);
                this.refreshUnreadCounts();
            });
            onCleanup(() => subscription.unsubscribe());
        });
    }
    loadMembers() {
        this.loadingMembers.set(true);
        this.pageError.set('');
        this.service.members().subscribe({
            next: (members) => {
                this.members.set(members);
                members.forEach((member) => this.loadMemberPhoto(member));
                this.loadingMembers.set(false);
            },
            error: (error) => {
                console.error('[MessagesPage] Chargement des membres impossible', error);
                this.pageError.set(error.error?.message ?? 'Impossible de charger les membres.');
                this.loadingMembers.set(false);
            },
        });
    }
    selectMember(member) {
        this.selectedMember.set(member);
        this.messages.set([]);
        this.loadingConversation.set(true);
        this.sendError.set('');
        this.service.conversation(member.id).subscribe({
            next: (conversation) => {
                this.selectedMember.set(conversation.member);
                this.loadMemberPhoto(conversation.member);
                this.messages.set(conversation.items);
                this.loadingConversation.set(false);
                this.refreshUnreadCounts();
            },
            error: (error) => {
                console.error('[MessagesPage] Chargement de la conversation impossible', error);
                this.pageError.set(error.error?.message ?? 'Impossible de charger cette conversation.');
                this.loadingConversation.set(false);
            },
        });
    }
    refreshUnreadCounts() {
        this.service.refreshUnreadCounts().subscribe({
            error: (error) => {
                console.error('[MessagesPage] Actualisation des compteurs impossible', error);
            },
        });
    }
    loadOwnPhoto(userId) {
        if (this.avatarLoading.has(userId) || this.avatarUrls()[userId]) {
            return;
        }
        this.avatarLoading.add(userId);
        this.avatarRequests.add(this.auth.profilePhoto().subscribe({
            next: (photo) => this.setAvatarUrl(userId, photo),
            error: (error) => {
                this.avatarLoading.delete(userId);
                console.error('[MessagesPage] Chargement de votre photo impossible', error);
            },
        }));
    }
    loadMemberPhoto(member) {
        if (!member.profilePhoto || this.avatarLoading.has(member.id) || this.avatarUrls()[member.id]) {
            return;
        }
        this.avatarLoading.add(member.id);
        this.avatarRequests.add(this.auth.memberPhoto(member.id).subscribe({
            next: (photo) => this.setAvatarUrl(member.id, photo),
            error: (error) => {
                this.avatarLoading.delete(member.id);
                console.error('[MessagesPage] Chargement de la photo du membre impossible', error);
            },
        }));
    }
    setAvatarUrl(userId, photo) {
        this.avatarLoading.delete(userId);
        const photoUrl = URL.createObjectURL(photo);
        const previousUrl = this.avatarUrls()[userId];
        if (previousUrl) {
            URL.revokeObjectURL(previousUrl);
        }
        this.avatarUrls.update((urls) => ({ ...urls, [userId]: photoUrl }));
    }
    ngOnDestroy() {
        this.avatarRequests.unsubscribe();
        Object.values(this.avatarUrls()).forEach((photoUrl) => URL.revokeObjectURL(photoUrl));
        this.avatarUrls.set({});
    }
    send() {
        const member = this.selectedMember();
        const content = this.content.value.trim();
        if (!member || !content || content.length > 2000 || this.sending()) {
            this.content.setValue(content);
            this.content.markAsTouched();
            return;
        }
        this.sending.set(true);
        this.sendError.set('');
        this.service.send(member.id, content).subscribe({
            next: (message) => {
                this.messages.update((messages) => [...messages, message]);
                this.content.reset('');
                this.sending.set(false);
            },
            error: (error) => {
                console.error('[MessagesPage] Envoi du message impossible', error);
                this.sendError.set(error.error?.message ?? 'Impossible d’envoyer le message.');
                this.sending.set(false);
            },
        });
    }
};
MessagesPageComponent = __decorate([
    Component({
        imports: [DatePipe, ReactiveFormsModule],
        templateUrl: './messages-page.html',
        styleUrl: './messages-page.css',
    })
], MessagesPageComponent);
export { MessagesPageComponent };
