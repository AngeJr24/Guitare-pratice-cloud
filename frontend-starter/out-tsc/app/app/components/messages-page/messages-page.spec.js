import '@angular/compiler';
import { describe, expect, it } from 'vitest';
import { filterMembersByName } from './messages-page';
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
