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
  selector: 'app-delete-product-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delete-product-modal.component.html',
  styleUrl: './delete-product-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteProductModalComponent {
  @Input() product: FinancialProduct | null = null;
  @Input() isDeleting = false;
  @Input() error: string | null = null;

  @Output() cancelled = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<FinancialProduct>();

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    if (!this.isDeleting) {
      this.cancelled.emit();
    }
  }

  cancel(): void {
    if (!this.isDeleting) {
      this.cancelled.emit();
    }
  }

  confirm(): void {
    if (this.product && !this.isDeleting) {
      this.confirmed.emit(this.product);
    }
  }
}
