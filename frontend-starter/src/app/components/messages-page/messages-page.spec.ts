import '@angular/compiler';
import { describe, expect, it } from 'vitest';
import { filterMembersByName, insertEmojiAtSelection } from './messages-page';

describe('MessagesPageComponent member search', () => {
  it('filters member names case-insensitively and ignores accents', () => {
    const members = [
      { id: 'member-1', name: 'Inès Bernard' },
      { id: 'member-2', name: 'Élodie Martin' },
    ];

    expect(filterMembersByName(members, '  ines ').map((member) => member.id)).toEqual([
      'member-1',
    ]);
    expect(filterMembersByName(members, 'MARTIN').map((member) => member.id)).toEqual([
      'member-2',
    ]);
    expect(filterMembersByName(members, '')).toEqual(members);
  });
});

describe('insertEmojiAtSelection', () => {
  it('inserts an emoji at the cursor or replaces the selected text', () => {
    expect(insertEmojiAtSelection('Salut !', '😊', 5, 5)).toBe('Salut😊 !');
    expect(insertEmojiAtSelection('Salut !', '❤️', 0, 5)).toBe('❤️ !');
  });

  it('does not exceed the message length limit', () => {
    expect(insertEmojiAtSelection('a'.repeat(2000), '😊', 2000, 2000)).toBeNull();
  });
});
