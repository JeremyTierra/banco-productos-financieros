import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import {
  ProductFormData,
  ProductFormMode,
  UpdateFinancialProductRequest,
} from '../../../../core/models/financial-product.model';
import { getApiErrorMessage } from '../../../../core/errors/api-error.mapper';
import { ProductApiService } from '../../../../core/services/product-api.service';
import {
  addOneYearToInputDate,
  releaseDateNotInPastValidator,
  revisionDateOneYearAfterReleaseValidator,
  uniqueProductIdValidator,
} from '../../../../shared/validators/product-form.validators';
import { ProductFormComponent } from '../../components/product-form/product-form.component';

interface ProductFormPageState {
  mode: ProductFormMode;
  loading: boolean;
  submitting: boolean;
  loadError: string | null;
  submitError: string | null;
}

@Component({
  selector: 'app-product-form-page',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductFormComponent],
  templateUrl: './product-form-page.component.html',
  styleUrl: './product-form-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormPageComponent implements OnInit, OnDestroy {
  readonly form = this.formBuilder.nonNullable.group(
    {
      id: this.formBuilder.nonNullable.control('', {
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(10),
        ],
        asyncValidators: [uniqueProductIdValidator(this.productApi)],
        updateOn: 'blur',
      }),
      name: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(100),
      ]),
      description: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200),
      ]),
      logo: this.formBuilder.nonNullable.control('', Validators.required),
      date_release: this.formBuilder.nonNullable.control('', [
        Validators.required,
        releaseDateNotInPastValidator(),
      ]),
      date_revision: this.formBuilder.nonNullable.control('', Validators.required),
    },
    {
      validators: [revisionDateOneYearAfterReleaseValidator()],
    }
  );

  state: ProductFormPageState = {
    mode: 'create',
    loading: false,
    submitting: false,
    loadError: null,
    submitError: null,
  };

  private readonly destroy$ = new Subject<void>();

  private initialFormValue: ProductFormData = {
    id: '',
    name: '',
    description: '',
    logo: '',
    date_release: '',
    date_revision: '',
  };

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly productApi: ProductApiService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.configureRevisionDateSync();

    const productId = this.route.snapshot.paramMap.get('id');

    if (productId) {
      this.loadProduct(productId);
      return;
    }

    this.configureCreateMode();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  submitForm(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.form.pending) {
      return;
    }

    const value = this.form.getRawValue() as ProductFormData;

    this.patchState({
      submitting: true,
      submitError: null,
    });

    const request$ =
      this.state.mode === 'create'
        ? this.productApi.createProduct(value)
        : this.productApi.updateProduct(value.id, this.toUpdateRequest(value));

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.router.navigate(['/products']);
      },
      error: (error: unknown) => {
        this.patchState({
          submitting: false,
          submitError: getApiErrorMessage(
            error,
            this.state.mode === 'create'
              ? 'No se pudo crear el producto.'
              : 'No se pudo actualizar el producto.'
          ),
        });
      },
    });
  }

  resetForm(): void {
    this.form.reset(this.initialFormValue);

    if (this.state.mode === 'edit') {
      this.form.controls.id.disable({ emitEvent: false });
    } else {
      this.form.controls.id.enable({ emitEvent: false });
    }

    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.patchState({ submitError: null });
  }

  retryLoad(): void {
    const productId = this.route.snapshot.paramMap.get('id');

    if (productId) {
      this.loadProduct(productId);
    }
  }

  private configureCreateMode(): void {
    this.initialFormValue = {
      id: '',
      name: '',
      description: '',
      logo: '',
      date_release: '',
      date_revision: '',
    };

    this.form.controls.id.enable({ emitEvent: false });

    this.patchState({
      mode: 'create',
      loading: false,
      loadError: null,
      submitError: null,
    });
  }

  private loadProduct(productId: string): void {
    this.patchState({
      mode: 'edit',
      loading: true,
      loadError: null,
      submitError: null,
    });

    this.productApi
      .getProductById(productId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (product) => {
          this.initialFormValue = {
            id: product.id,
            name: product.name,
            description: product.description,
            logo: product.logo,
            date_release: product.date_release,
            date_revision: product.date_revision,
          };

          this.form.reset(this.initialFormValue);
          this.form.controls.id.disable({ emitEvent: false });
          this.form.markAsPristine();
          this.form.markAsUntouched();

          this.patchState({
            mode: 'edit',
            loading: false,
            loadError: null,
          });
        },
        error: (error: unknown) => {
          this.patchState({
            mode: 'edit',
            loading: false,
            loadError: getApiErrorMessage(
              error,
              'No se pudo cargar el producto seleccionado.'
            ),
          });
        },
      });
  }

  private configureRevisionDateSync(): void {
    this.form.controls.date_release.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((releaseDate) => {
        const revisionDate = releaseDate
          ? addOneYearToInputDate(releaseDate)
          : '';

        this.form.controls.date_revision.setValue(revisionDate, {
          emitEvent: false,
        });

        this.form.updateValueAndValidity({ emitEvent: false });
        this.changeDetectorRef.markForCheck();
      });
  }

  private toUpdateRequest(
    value: ProductFormData
  ): UpdateFinancialProductRequest {
    return {
      name: value.name,
      description: value.description,
      logo: value.logo,
      date_release: value.date_release,
      date_revision: value.date_revision,
    };
  }

  private patchState(partialState: Partial<ProductFormPageState>): void {
    this.state = {
      ...this.state,
      ...partialState,
    };

    this.changeDetectorRef.markForCheck();
  }
}
