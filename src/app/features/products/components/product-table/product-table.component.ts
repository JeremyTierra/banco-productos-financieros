import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FinancialProduct } from '../../../../core/models/financial-product.model';
import { ProductActionsMenuComponent } from '../product-actions-menu/product-actions-menu.component';

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [CommonModule, ProductActionsMenuComponent],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductTableComponent {
  @Input() products: FinancialProduct[] = [];
  @Input() isLoading = false;
  @Input() skeletonRows = 5;

  @Output() editProduct = new EventEmitter<FinancialProduct>();
  @Output() deleteProduct = new EventEmitter<FinancialProduct>();

  get skeletonItems(): number[] {
    return Array.from({ length: this.skeletonRows });
  }

  trackByProductId(_: number, product: FinancialProduct): string {
    return product.id;
  }

  getProductInitials(product: FinancialProduct): string {
    const source = product.name || product.id || 'P';

    return source
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }

  formatDate(value: string): string {
    if (!value) {
      return '-';
    }

    const [year, month, day] = value.split('-');

    if (!year || !month || !day) {
      return value;
    }

    return `${day}/${month}/${year}`;
  }

  onEditProduct(product: FinancialProduct): void {
    this.editProduct.emit(product);
  }

  onDeleteProduct(product: FinancialProduct): void {
    this.deleteProduct.emit(product);
  }
}
