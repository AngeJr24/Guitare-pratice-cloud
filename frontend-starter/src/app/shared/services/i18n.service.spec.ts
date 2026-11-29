import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  beforeEach(() => {
    window.localStorage.removeItem('gpc-language');
    document.documentElement.lang = 'fr';
  });

  afterEach(() => {
    window.localStorage.removeItem('gpc-language');
    document.documentElement.lang = 'fr';
  });

  it('uses French by default', () => {
    const service = new I18nService();

    expect(service.language()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
    expect(document.title).toBe('Guitar Practice Cloud — Messagerie musicale');
  });

  it('persists language changes and interpolates translated text', () => {
    const service = new I18nService();

    service.setLanguage('en');

    expect(service.translate('{count} messages non lus', { count: 3 })).toBe(
      '3 unread messages',
    );
    expect(window.localStorage.getItem('gpc-language')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Guitar Practice Cloud — Music community');
    expect(new I18nService().language()).toBe('en');
  });

  it('falls back to the source string for untranslated keys', () => {
    const service = new I18nService();
    service.setLanguage('en');

    expect(service.translate('Texte absent')).toBe('Texte absent');
  });
});
