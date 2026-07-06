import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { catchError, map, Observable, of, switchMap, timer } from 'rxjs';

import { ProductApiService } from '../../core/services/product-api.service';

export function releaseDateNotInPastValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    return value < getTodayInputValue() ? { releaseDateInPast: true } : null;
  };
}

export function revisionDateOneYearAfterReleaseValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const releaseDate = control.get('date_release')?.value;
    const revisionDate = control.get('date_revision')?.value;

    if (!releaseDate || !revisionDate) {
      return null;
    }

    const expectedRevisionDate = addOneYearToInputDate(releaseDate);

    return revisionDate === expectedRevisionDate
      ? null
      : { revisionDateNotOneYearAfterRelease: true };
  };
}

export function uniqueProductIdValidator(
  productApi: ProductApiService
): AsyncValidatorFn {
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> => {
    const value = control.value?.trim();

    if (!value || value.length < 3 || value.length > 10) {
      return of(null);
    }

    return timer(350).pipe(
      switchMap(() => productApi.verifyProductId(value)),
      map((exists) => (exists ? { productIdExists: true } : null)),
      catchError(() => of(null))
    );
  };
}

export function getTodayInputValue(): string {
  return formatDateAsInputValue(new Date());
}

export function addOneYearToInputDate(value: string): string {
  const date = parseInputDate(value);

  if (!date) {
    return '';
  }

  date.setFullYear(date.getFullYear() + 1);

  return formatDateAsInputValue(date);
}

function parseInputDate(value: string): Date | null {
  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

function formatDateAsInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
}
