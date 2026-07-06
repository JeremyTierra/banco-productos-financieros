import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CreateFinancialProductRequest,
  DeleteProductResponse,
  FinancialProduct,
  ProductMutationResponse,
  ProductsResponse,
  UpdateFinancialProductRequest,
} from '../models/financial-product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductApiService {
  private readonly baseUrl = '/bp/products';

  constructor(private readonly http: HttpClient) {}

  getProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.baseUrl);
  }

  getProductById(id: string): Observable<FinancialProduct> {
    return this.http.get<FinancialProduct>(`${this.baseUrl}/${id}`);
  }

  createProduct(
    product: CreateFinancialProductRequest
  ): Observable<ProductMutationResponse> {
    return this.http.post<ProductMutationResponse>(this.baseUrl, product);
  }

  updateProduct(
    id: string,
    product: UpdateFinancialProductRequest
  ): Observable<ProductMutationResponse> {
    return this.http.put<ProductMutationResponse>(
      `${this.baseUrl}/${id}`,
      product
    );
  }

  deleteProduct(id: string): Observable<DeleteProductResponse> {
    return this.http.delete<DeleteProductResponse>(`${this.baseUrl}/${id}`);
  }

  verifyProductId(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/verification/${id}`);
  }
}
