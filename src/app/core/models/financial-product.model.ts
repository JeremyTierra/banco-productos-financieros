export interface FinancialProduct {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

export interface ProductsResponse {
  data: FinancialProduct[];
}

export interface ProductMutationResponse {
  message: string;
  data: FinancialProduct;
}

export interface DeleteProductResponse {
  message: string;
}

export type CreateFinancialProductRequest = FinancialProduct;

export type UpdateFinancialProductRequest = Omit<FinancialProduct, 'id'>;

export type ProductFormMode = 'create' | 'edit';

export interface ProductFormData {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}
