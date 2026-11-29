import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService } from '../services/i18n.service';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(
    value: string | null | undefined,
    params: Record<string, string | number> = {},
  ): string {
    return value ? this.i18n.translate(value, params) : '';
  }
}
