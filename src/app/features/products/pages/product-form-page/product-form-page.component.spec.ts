import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { ProductFormPageComponent } from './product-form-page.component';
import { ProductApiService } from '../../../../core/services/product-api.service';
import { FinancialProduct } from '../../../../core/models/financial-product.model';

describe('ProductFormPageComponent', () => {
  let component: ProductFormPageComponent;
  let fixture: ComponentFixture<ProductFormPageComponent>;
  let productApi: jasmine.SpyObj<ProductApiService>;
  let router: Router;

  const product: FinancialProduct = {
    id: 'trj-crd',
    name: 'Tarjeta Credito',
    description: 'Tarjeta de consumo bajo modalidad de credito',
    logo: 'assets-1.png',
    date_release: '2026-07-19',
    date_revision: '2027-07-19',
  };

  async function configureTestingModule(routeId?: string): Promise<void> {
    productApi = jasmine.createSpyObj<ProductApiService>('ProductApiService', [
      'verifyProductId',
      'createProduct',
      'updateProduct',
      'getProductById',
    ]);

    productApi.verifyProductId.and.returnValue(of(false));
    productApi.createProduct.and.returnValue(
      of({ message: 'Product added successfully', data: product })
    );
    productApi.updateProduct.and.returnValue(
      of({ message: 'Product updated successfully', data: product })
    );
    productApi.getProductById.and.returnValue(of(product));

    await TestBed.configureTestingModule({
      imports: [ProductFormPageComponent, RouterTestingModule],
      providers: [
        { provide: ProductApiService, useValue: productApi },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(routeId ? { id: routeId } : {}),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
  }

  it('should create in create mode', async () => {
    await configureTestingModule();

    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.state.mode).toBe('create');
  });

  it('should synchronize revision date from release date', async () => {
    await configureTestingModule();

    fixture.detectChanges();

    component.form.controls.date_release.setValue('2026-07-19');

    expect(component.form.controls.date_revision.value).toBe('2027-07-19');
  });

  it('should create product when form is valid', async () => {
    await configureTestingModule();

    fixture.detectChanges();

    component.form.controls.id.clearAsyncValidators();
    component.form.controls.id.updateValueAndValidity();

    component.form.setValue(product);

    component.submitForm();

    expect(productApi.createProduct).toHaveBeenCalledWith(product);
    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('should load product in edit mode and disable id', async () => {
    await configureTestingModule(product.id);

    fixture.detectChanges();

    expect(productApi.getProductById).toHaveBeenCalledWith(product.id);
    expect(component.state.mode).toBe('edit');
    expect(component.form.controls.id.disabled).toBeTrue();
  });

  it('should update product in edit mode', async () => {
    await configureTestingModule(product.id);

    fixture.detectChanges();

    component.submitForm();

    expect(productApi.updateProduct).toHaveBeenCalledWith(product.id, {
      name: product.name,
      description: product.description,
      logo: product.logo,
      date_release: product.date_release,
      date_revision: product.date_revision,
    });
  });

  it('should show load error when edit product fails', async () => {
    await configureTestingModule(product.id);

    productApi.getProductById.and.returnValue(
      throwError(() => new Error('load error'))
    );

    fixture.detectChanges();

    expect(component.state.loadError).toBe(
      'No se pudo cargar el producto seleccionado.'
    );
  });
});
