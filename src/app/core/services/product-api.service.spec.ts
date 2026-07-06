import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ProductApiService } from './product-api.service';
import { FinancialProduct } from '../models/financial-product.model';

describe('ProductApiService', () => {
  let service: ProductApiService;
  let httpMock: HttpTestingController;

  const product: FinancialProduct = {
    id: 'trj-crd',
    name: 'Tarjeta Credito',
    description: 'Tarjeta de consumo bajo modalidad de credito',
    logo: 'assets-1.png',
    date_release: '2026-07-19',
    date_revision: '2027-07-19',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });

    service = TestBed.inject(ProductApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get financial products', () => {
    service.getProducts().subscribe((response) => {
      expect(response.data).toEqual([product]);
    });

    const request = httpMock.expectOne('/bp/products');

    expect(request.request.method).toBe('GET');

    request.flush({ data: [product] });
  });

  it('should get a product by id', () => {
    service.getProductById(product.id).subscribe((response) => {
      expect(response).toEqual(product);
    });

    const request = httpMock.expectOne(`/bp/products/${product.id}`);

    expect(request.request.method).toBe('GET');

    request.flush(product);
  });

  it('should create a financial product', () => {
    service.createProduct(product).subscribe((response) => {
      expect(response.message).toBe('Product added successfully');
      expect(response.data).toEqual(product);
    });

    const request = httpMock.expectOne('/bp/products');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(product);

    request.flush({
      message: 'Product added successfully',
      data: product,
    });
  });

  it('should update a financial product', () => {
    const updateRequest = {
      name: product.name,
      description: product.description,
      logo: product.logo,
      date_release: product.date_release,
      date_revision: product.date_revision,
    };

    service.updateProduct(product.id, updateRequest).subscribe((response) => {
      expect(response.message).toBe('Product updated successfully');
      expect(response.data).toEqual(product);
    });

    const request = httpMock.expectOne(`/bp/products/${product.id}`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(updateRequest);

    request.flush({
      message: 'Product updated successfully',
      data: product,
    });
  });

  it('should delete a financial product', () => {
    service.deleteProduct(product.id).subscribe((response) => {
      expect(response.message).toBe('Product removed successfully');
    });

    const request = httpMock.expectOne(`/bp/products/${product.id}`);

    expect(request.request.method).toBe('DELETE');

    request.flush({
      message: 'Product removed successfully',
    });
  });

  it('should verify if a product id exists', () => {
    service.verifyProductId(product.id).subscribe((exists) => {
      expect(exists).toBeTrue();
    });

    const request = httpMock.expectOne(`/bp/products/verification/${product.id}`);

    expect(request.request.method).toBe('GET');

    request.flush(true);
  });
});
