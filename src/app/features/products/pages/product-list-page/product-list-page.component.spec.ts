import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { ProductListPageComponent } from './product-list-page.component';
import { ProductApiService } from '../../../../core/services/product-api.service';
import { FinancialProduct } from '../../../../core/models/financial-product.model';

describe('ProductListPageComponent', () => {
  let component: ProductListPageComponent;
  let fixture: ComponentFixture<ProductListPageComponent>;
  let productApi: jasmine.SpyObj<ProductApiService>;
  let router: Router;

  const product: FinancialProduct = {
    id: 'trj-crd',
    name: 'Tarjeta Credito',
    description: 'Tarjeta de consumo bajo modalidad de credito',
    logo: '',
    date_release: '2026-07-19',
    date_revision: '2027-07-19',
  };

  beforeEach(async () => {
    productApi = jasmine.createSpyObj<ProductApiService>('ProductApiService', [
      'getProducts',
      'deleteProduct',
    ]);

    productApi.getProducts.and.returnValue(of({ data: [product] }));
    productApi.deleteProduct.and.returnValue(
      of({ message: 'Product removed successfully' })
    );

    await TestBed.configureTestingModule({
      imports: [ProductListPageComponent, RouterTestingModule],
      providers: [{ provide: ProductApiService, useValue: productApi }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load and render products', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(productApi.getProducts).toHaveBeenCalled();
    expect(compiled.textContent).toContain('Tarjeta Credito');
    expect(compiled.textContent).toContain('1 Resultados');
  }));

  it('should filter products by search term', fakeAsync(() => {
    fixture.detectChanges();
    tick(300);

    component.searchControl.setValue('credito');
    tick(300);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Tarjeta Credito');
  }));

  it('should navigate to edit product', () => {
    spyOn(router, 'navigate');

    component.goToEditProduct(product);

    expect(router.navigate).toHaveBeenCalledWith([
      '/products',
      product.id,
      'edit',
    ]);
  });

  it('should open and close delete modal', () => {
    component.openDeleteModal(product);

    expect(component.productToDelete).toEqual(product);

    component.closeDeleteModal();

    expect(component.productToDelete).toBeNull();
  });

  it('should delete product and reload list', () => {
    component.confirmDeleteProduct(product);

    expect(productApi.deleteProduct).toHaveBeenCalledWith(product.id);
    expect(component.productToDelete).toBeNull();
    expect(component.successMessage).toContain('eliminado correctamente');
  });

  it('should show delete error', () => {
    productApi.deleteProduct.and.returnValue(
      throwError(() => new Error('delete error'))
    );

    component.confirmDeleteProduct(product);

    expect(component.deleteProductError).toBe('No se pudo eliminar el producto.');
  });
});
