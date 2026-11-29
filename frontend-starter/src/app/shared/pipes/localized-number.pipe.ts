import { Pipe, PipeTransform, inject } from '@angular/core';
import { formatNumber, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { I18nService } from '../services/i18n.service';

registerLocaleData(localeFr, 'fr-FR');

@Pipe({ name: 'localizedNumber', standalone: true, pure: false })
export class LocalizedNumberPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: number, digitsInfo = '1.0-3'): string {
    const locale = this.i18n.language() === 'fr' ? 'fr-FR' : 'en-US';
    return formatNumber(value, locale, digitsInfo);
  }
}
