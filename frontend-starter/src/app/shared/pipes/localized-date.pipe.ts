import { Pipe, PipeTransform, inject } from '@angular/core';
import { formatDate, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { I18nService } from '../services/i18n.service';

registerLocaleData(localeFr, 'fr-FR');

@Pipe({ name: 'localizedDate', standalone: true, pure: false })
export class LocalizedDatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: string | number | Date, format = 'medium'): string {
    const locale = this.i18n.language() === 'fr' ? 'fr-FR' : 'en-US';
    return formatDate(value, format, locale);
  }
}
