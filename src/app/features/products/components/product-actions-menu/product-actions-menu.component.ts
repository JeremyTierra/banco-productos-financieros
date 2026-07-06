import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { FinancialProduct } from '../../../../core/models/financial-product.model';

@Component({
  selector: 'app-product-actions-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-actions-menu.component.html',
  styleUrl: './product-actions-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductActionsMenuComponent {
  @Input({ required: true }) product!: FinancialProduct;

  @Output() edit = new EventEmitter<FinancialProduct>();
  @Output() delete = new EventEmitter<FinancialProduct>();

  isOpen = false;

  @HostListener('document:click')
  closeMenu(): void {
    this.isOpen = false;
  }

  toggleMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isOpen = !this.isOpen;
  }

  editProduct(event: MouseEvent): void {
    event.stopPropagation();
    this.isOpen = false;
    this.edit.emit(this.product);
  }

  deleteProduct(event: MouseEvent): void {
    event.stopPropagation();
    this.isOpen = false;
    this.delete.emit(this.product);
  }
}
