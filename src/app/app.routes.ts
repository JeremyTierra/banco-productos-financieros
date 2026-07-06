import { Routes } from '@angular/router';

import { ProductListPageComponent } from './features/products/pages/product-list-page/product-list-page.component';
import { ProductFormPageComponent } from './features/products/pages/product-form-page/product-form-page.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full',
  },
  {
    path: 'products',
    component: ProductListPageComponent,
  },
  {
    path: 'products/new',
    component: ProductFormPageComponent,
  },
  {
    path: 'products/:id/edit',
    component: ProductFormPageComponent,
  },
  {
    path: '**',
    redirectTo: 'products',
  },
];
