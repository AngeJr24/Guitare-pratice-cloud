import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EMPTY, Subscription, catchError, switchMap, timer } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { MessagingService } from '../../shared/services/messaging.service';
import { DirectMessage, SocialMember } from '../../shared/models/messaging.model';
import { LocalizedDatePipe } from '../../shared/pipes/localized-date.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

const MAX_MESSAGE_LENGTH = 2000;

function normalizeMemberName(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function insertEmojiAtSelection(
  content: string,
  emoji: string,
  selectionStart: number,
  selectionEnd: number,
): string | null {
  const updatedContent =
    content.slice(0, selectionStart) + emoji + content.slice(selectionEnd);
  return updatedContent.length <= MAX_MESSAGE_LENGTH ? updatedContent : null;
}

export function filterMembersByName(
  members: SocialMember[],
  search: string,
): SocialMember[] {
  const query = normalizeMemberName(search.trim());
  return members.filter((member) =>
    normalizeMemberName(member.name).includes(query),
  );
}

@Component({
  imports: [LocalizedDatePipe, ReactiveFormsModule, TranslatePipe],
  templateUrl: './messages-page.html',
  styleUrl: './messages-page.css',
})
export class MessagesPageComponent implements OnDestroy {
  readonly service = inject(MessagingService);
  private readonly auth = inject(AuthService);

  readonly members = signal<SocialMember[]>([]);
  readonly memberSearch = signal('');
  readonly filteredMembers = computed(() =>
    filterMembersByName(this.members(), this.memberSearch()),
  );
  readonly selectedMember = signal<SocialMember | null>(null);
  readonly messages = signal<DirectMessage[]>([]);
  readonly avatarUrls = signal<Record<string, string>>({});
  readonly loadingMembers = signal(false);
  readonly loadingConversation = signal(false);
  readonly sending = signal(false);
  readonly emojiPickerOpen = signal(false);
  readonly emojiOptions = [
    '😀', '😂', '😍', '🥰', '😎',
    '😢', '😡', '👍', '🙏', '👏',
    '❤️', '🔥', '🎸', '👀', '🤔',
  ];
  readonly pageError = signal('');
  readonly sendError = signal('');
  readonly content = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(MAX_MESSAGE_LENGTH)],
  });
  readonly form = new FormGroup({ content: this.content });
  readonly currentUserId = () => this.auth.currentUser()?.id ?? '';
  private readonly subscriptions = new Subscription();
  private readonly avatarLoading = new Set<string>();

  constructor() {
    this.loadMembers();
    this.subscriptions.add(
      timer(15000, 15000)
        .pipe(
          switchMap(() =>
            this.service.members().pipe(
              catchError((error: unknown) => {
                console.error('[MessagesPage] Actualisation des membres impossible', error);
                return EMPTY;
              }),
            ),
          ),
        )
        .subscribe((members) => {
          this.members.set(members);
          members.forEach((member) => this.loadMemberPhoto(member));
        }),
    );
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
        .pipe(
          switchMap(() =>
            this.service.conversation(member.id).pipe(
              catchError((error: unknown) => {
                console.error('[MessagesPage] Actualisation impossible', error);
                return EMPTY;
              }),
            ),
          ),
        )
        .subscribe((conversation) => {
          this.messages.set(conversation.items);
          this.refreshUnreadCounts();
        });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  loadMembers(): void {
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

  selectMember(member: SocialMember): void {
    this.selectedMember.set(member);
    this.messages.set([]);
    this.loadingConversation.set(true);
    this.sendError.set('');
    this.emojiPickerOpen.set(false);
    this.service.conversation(member.id).subscribe({
      next: (conversation) => {
        if (this.selectedMember()?.id !== member.id) {
          return;
        }
        this.selectedMember.set(conversation.member);
        this.loadMemberPhoto(conversation.member);
        this.messages.set(conversation.items);
        this.loadingConversation.set(false);
        this.refreshUnreadCounts();
      },
      error: (error) => {
        if (this.selectedMember()?.id !== member.id) {
          return;
        }
        console.error('[MessagesPage] Chargement de la conversation impossible', error);
        this.pageError.set(error.error?.message ?? 'Impossible de charger cette conversation.');
        this.loadingConversation.set(false);
      },
    });
  }

  private refreshUnreadCounts(): void {
    this.service.refreshUnreadCounts().subscribe({
      error: (error) => {
        console.error('[MessagesPage] Actualisation des compteurs impossible', error);
      },
    });
  }

  private loadOwnPhoto(userId: string): void {
    if (this.avatarLoading.has(userId) || this.avatarUrls()[userId]) {
      return;
    }

    this.avatarLoading.add(userId);
    this.subscriptions.add(
      this.auth.profilePhoto().subscribe({
        next: (photo) => this.setAvatarUrl(userId, photo),
        error: (error: unknown) => {
          this.avatarLoading.delete(userId);
          console.error('[MessagesPage] Chargement de votre photo impossible', error);
        },
      }),
    );
  }

  private loadMemberPhoto(member: SocialMember): void {
    if (!member.profilePhoto || this.avatarLoading.has(member.id) || this.avatarUrls()[member.id]) {
      return;
    }

    this.avatarLoading.add(member.id);
    this.subscriptions.add(
      this.auth.memberPhoto(member.id).subscribe({
        next: (photo) => this.setAvatarUrl(member.id, photo),
        error: (error: unknown) => {
          this.avatarLoading.delete(member.id);
          console.error('[MessagesPage] Chargement de la photo du membre impossible', error);
        },
      }),
    );
  }

  private setAvatarUrl(userId: string, photo: Blob): void {
    this.avatarLoading.delete(userId);
    const photoUrl = URL.createObjectURL(photo);
    const previousUrl = this.avatarUrls()[userId];
    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
    }
    this.avatarUrls.update((urls) => ({ ...urls, [userId]: photoUrl }));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    Object.values(this.avatarUrls()).forEach((photoUrl) => URL.revokeObjectURL(photoUrl));
    this.avatarUrls.set({});
  }

  send(): void {
    const member = this.selectedMember();
    const content = this.content.value.trim();
    if (!member || !content || content.length > MAX_MESSAGE_LENGTH || this.sending()) {
      this.content.setValue(content);
      this.content.markAsTouched();
      return;
    }

    this.sending.set(true);
    this.sendError.set('');
    this.service.send(member.id, content).subscribe({
      next: (message) => {
        this.messages.update((messages) => [...messages, message]);
        this.promoteMember(member.id);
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

  toggleEmojiPicker(): void {
    this.emojiPickerOpen.update((open) => !open);
  }

  insertEmoji(emoji: string, textarea: HTMLTextAreaElement): void {
    const selectionStart = textarea.selectionStart;
    const updatedContent = insertEmojiAtSelection(
      this.content.value,
      emoji,
      selectionStart,
      textarea.selectionEnd,
    );
    if (updatedContent === null) {
      this.sendError.set('Le message ne peut pas dépasser 2000 caractères.');
      return;
    }

    this.content.setValue(updatedContent);
    this.content.markAsDirty();
    this.sendError.set('');
    textarea.focus();
    textarea.setSelectionRange(selectionStart + emoji.length, selectionStart + emoji.length);
  }

  closeConversation(): void {
    this.selectedMember.set(null);
    this.messages.set([]);
    this.loadingConversation.set(false);
    this.sendError.set('');
    this.emojiPickerOpen.set(false);
  }

  private promoteMember(memberId: string): void {
    this.members.update((members) => {
      const member = members.find((item) => item.id === memberId);
      return member
        ? [member, ...members.filter((item) => item.id !== memberId)]
        : members;
    });
  }
}
