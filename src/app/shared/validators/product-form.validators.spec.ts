import { ValidationErrors, FormControl, FormGroup } from '@angular/forms';
import { fakeAsync, tick } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';

import {
  addOneYearToInputDate,
  getTodayInputValue,
  releaseDateNotInPastValidator,
  revisionDateOneYearAfterReleaseValidator,
  uniqueProductIdValidator,
} from './product-form.validators';
import { ProductApiService } from '../../core/services/product-api.service';

describe('product form validators', () => {
  it('should allow empty release date because required validator handles it', () => {
    const control = new FormControl('');
    const validator = releaseDateNotInPastValidator();

    expect(validator(control)).toBeNull();
  });

  it('should allow release date equal to today', () => {
    const control = new FormControl(getTodayInputValue());
    const validator = releaseDateNotInPastValidator();

    expect(validator(control)).toBeNull();
  });

  it('should reject release date in the past', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const control = new FormControl(formatDateAsInputValue(yesterday));
    const validator = releaseDateNotInPastValidator();

    expect(validator(control)).toEqual({ releaseDateInPast: true });
  });

  it('should add one year to input date', () => {
    expect(addOneYearToInputDate('2026-07-19')).toBe('2027-07-19');
  });

  it('should return empty string when input date is invalid', () => {
    expect(addOneYearToInputDate('invalid')).toBe('');
  });

  it('should validate revision date exactly one year after release date', () => {
    const form = new FormGroup(
      {
        date_release: new FormControl('2026-07-19'),
        date_revision: new FormControl('2027-07-19'),
      },
      {
        validators: [revisionDateOneYearAfterReleaseValidator()],
      }
    );

    expect(form.errors).toBeNull();
  });

  it('should ignore revision validation when release date is empty', () => {
    const form = new FormGroup(
      {
        date_release: new FormControl(''),
        date_revision: new FormControl('2027-07-19'),
      },
      {
        validators: [revisionDateOneYearAfterReleaseValidator()],
      }
    );

    expect(form.errors).toBeNull();
  });

  it('should ignore revision validation when revision date is empty', () => {
    const form = new FormGroup(
      {
        date_release: new FormControl('2026-07-19'),
        date_revision: new FormControl(''),
      },
      {
        validators: [revisionDateOneYearAfterReleaseValidator()],
      }
    );

    expect(form.errors).toBeNull();
  });

  it('should reject revision date when it is not one year after release date', () => {
    const form = new FormGroup(
      {
        date_release: new FormControl('2026-07-19'),
        date_revision: new FormControl('2027-07-18'),
      },
      {
        validators: [revisionDateOneYearAfterReleaseValidator()],
      }
    );

    expect(form.errors).toEqual({
      revisionDateNotOneYearAfterRelease: true,
    });
  });

  it('should return null without calling API when id is empty', fakeAsync(() => {
    const productApi = {
      verifyProductId: jasmine.createSpy(),
    } as unknown as ProductApiService;

    const validator = uniqueProductIdValidator(productApi);
    const control = new FormControl('');

    let result: ValidationErrors | null | undefined;
    const validation$ = validator(control) as Observable<ValidationErrors | null>;

    validation$.subscribe((validationResult: ValidationErrors | null) => {
      result = validationResult;
    });

    tick(350);

    expect(productApi.verifyProductId).not.toHaveBeenCalled();
    expect(result).toBeNull();
  }));

  it('should return null without calling API when id length is less than 3', fakeAsync(() => {
    const productApi = {
      verifyProductId: jasmine.createSpy(),
    } as unknown as ProductApiService;

    const validator = uniqueProductIdValidator(productApi);
    const control = new FormControl('ab');

    let result: ValidationErrors | null | undefined;
    const validation$ = validator(control) as Observable<ValidationErrors | null>;

    validation$.subscribe((validationResult: ValidationErrors | null) => {
      result = validationResult;
    });

    tick(350);

    expect(productApi.verifyProductId).not.toHaveBeenCalled();
    expect(result).toBeNull();
  }));

  it('should return null without calling API when id length is greater than 10', fakeAsync(() => {
    const productApi = {
      verifyProductId: jasmine.createSpy(),
    } as unknown as ProductApiService;

    const validator = uniqueProductIdValidator(productApi);
    const control = new FormControl('abcdefghijkl');

    let result: ValidationErrors | null | undefined;
    const validation$ = validator(control) as Observable<ValidationErrors | null>;

    validation$.subscribe((validationResult: ValidationErrors | null) => {
      result = validationResult;
    });

    tick(350);

    expect(productApi.verifyProductId).not.toHaveBeenCalled();
    expect(result).toBeNull();
  }));

  it('should return productIdExists when API says id already exists', fakeAsync(() => {
    const productApi = {
      verifyProductId: jasmine.createSpy().and.returnValue(of(true)),
    } as unknown as ProductApiService;

    const validator = uniqueProductIdValidator(productApi);
    const control = new FormControl('trj-crd');

    let result: ValidationErrors | null | undefined;
    const validation$ = validator(control) as Observable<ValidationErrors | null>;

    validation$.subscribe((validationResult: ValidationErrors | null) => {
      result = validationResult;
    });

    tick(350);

    expect(productApi.verifyProductId).toHaveBeenCalledWith('trj-crd');
    expect(result).toEqual({ productIdExists: true });
  }));

  it('should return null when API says id does not exist', fakeAsync(() => {
    const productApi = {
      verifyProductId: jasmine.createSpy().and.returnValue(of(false)),
    } as unknown as ProductApiService;

    const validator = uniqueProductIdValidator(productApi);
    const control = new FormControl('new-id');

    let result: ValidationErrors | null | undefined;
    const validation$ = validator(control) as Observable<ValidationErrors | null>;

    validation$.subscribe((validationResult: ValidationErrors | null) => {
      result = validationResult;
    });

    tick(350);

    expect(productApi.verifyProductId).toHaveBeenCalledWith('new-id');
    expect(result).toBeNull();
  }));

  it('should return null when verification API fails', fakeAsync(() => {
    const productApi = {
      verifyProductId: jasmine
        .createSpy()
        .and.returnValue(throwError(() => new Error('API error'))),
    } as unknown as ProductApiService;

    const validator = uniqueProductIdValidator(productApi);
    const control = new FormControl('new-id');

    let result: ValidationErrors | null | undefined;
    const validation$ = validator(control) as Observable<ValidationErrors | null>;

    validation$.subscribe((validationResult: ValidationErrors | null) => {
      result = validationResult;
    });

    tick(350);

    expect(productApi.verifyProductId).toHaveBeenCalledWith('new-id');
    expect(result).toBeNull();
  }));
});

function formatDateAsInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
}
