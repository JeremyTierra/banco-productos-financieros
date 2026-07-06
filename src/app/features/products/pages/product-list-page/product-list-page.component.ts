import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  concat,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';

import { getApiErrorMessage } from '../../../../core/errors/api-error.mapper';
import { FinancialProduct } from '../../../../core/models/financial-product.model';
import { ProductApiService } from '../../../../core/services/product-api.service';
import { DeleteProductModalComponent } from '../../components/delete-product-modal/delete-product-modal.component';
import { ProductTableComponent } from '../../components/product-table/product-table.component';

interface ProductsState {
  loading: boolean;
  products: FinancialProduct[];
  error: string | null;
}

interface ProductsListViewModel {
  loading: boolean;
  error: string | null;
  products: FinancialProduct[];
  totalResults: number;
  pageSize: number;
  hasProductsLoaded: boolean;
  searchTerm: string;
}

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    ProductTableComponent,
    DeleteProductModalComponent,
  ],
  templateUrl: './product-list-page.component.html',
  styleUrl: './product-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListPageComponent {
  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly pageSizeControl = new FormControl<number>(5, { nonNullable: true });
  readonly pageSizeOptions = [5, 10, 20];

  productToDelete: FinancialProduct | null = null;
  isDeletingProduct = false;
  deleteProductError: string | null = null;
  successMessage: string | null = null;

  private readonly reloadProductsSubject = new BehaviorSubject<void>(undefined);

  private readonly productsState$: Observable<ProductsState> =
    this.reloadProductsSubject.pipe(
      switchMap(() =>
        concat(
          of({
            loading: true,
            products: [],
            error: null,
          }),
          this.productApi.getProducts().pipe(
            map((response) => ({
              loading: false,
              products: response.data ?? [],
              error: null,
            })),
            catchError((error: unknown) =>
              of({
                loading: false,
                products: [],
                error: getApiErrorMessage(
                  error,
                  'No se pudo cargar el listado de productos.'
                ),
              })
            )
          )
        )
      )
    );

  readonly vm$: Observable<ProductsListViewModel> = combineLatest([
    this.productsState$,
    this.searchControl.valueChanges.pipe(
      startWith(this.searchControl.value),
      debounceTime(250),
      distinctUntilChanged(),
      map((value) => value.trim().toLowerCase())
    ),
    this.pageSizeControl.valueChanges.pipe(startWith(this.pageSizeControl.value)),
  ]).pipe(
    map(([state, searchTerm, pageSize]) => {
      const filteredProducts = this.filterProducts(state.products, searchTerm);
      const visibleProducts = filteredProducts.slice(0, pageSize);

      return {
        loading: state.loading,
        error: state.error,
        products: visibleProducts,
        totalResults: filteredProducts.length,
        pageSize,
        hasProductsLoaded: state.products.length > 0,
        searchTerm,
      };
    })
  );

  constructor(
    private readonly productApi: ProductApiService,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  reloadProducts(): void {
    this.reloadProductsSubject.next();
  }

  goToEditProduct(product: FinancialProduct): void {
    this.router.navigate(['/products', product.id, 'edit']);
  }

  openDeleteModal(product: FinancialProduct): void {
    this.productToDelete = product;
    this.deleteProductError = null;
    this.successMessage = null;
    this.changeDetectorRef.markForCheck();
  }

  closeDeleteModal(): void {
    if (this.isDeletingProduct) {
      return;
    }

    this.productToDelete = null;
    this.deleteProductError = null;
    this.changeDetectorRef.markForCheck();
  }

  confirmDeleteProduct(product: FinancialProduct): void {
    this.isDeletingProduct = true;
    this.deleteProductError = null;
    this.successMessage = null;
    this.changeDetectorRef.markForCheck();

    this.productApi.deleteProduct(product.id).subscribe({
      next: () => {
        this.isDeletingProduct = false;
        this.productToDelete = null;
        this.successMessage = `Producto ${product.name} eliminado correctamente.`;
        this.reloadProducts();
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.isDeletingProduct = false;
        this.deleteProductError = getApiErrorMessage(
          error,
          'No se pudo eliminar el producto.'
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  dismissSuccessMessage(): void {
    this.successMessage = null;
    this.changeDetectorRef.markForCheck();
  }

  private filterProducts(
    products: FinancialProduct[],
    searchTerm: string
  ): FinancialProduct[] {
    if (!searchTerm) {
      return products;
    }

    return products.filter((product) =>
      [product.id, product.name, product.description]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm)
    );
  }
}
