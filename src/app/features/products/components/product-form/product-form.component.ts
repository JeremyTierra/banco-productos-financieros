import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ProductFormMode } from '../../../../core/models/financial-product.model';

type ProductFieldName =
  | 'id'
  | 'name'
  | 'description'
  | 'logo'
  | 'date_release'
  | 'date_revision';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormComponent {
  @Input() form!: FormGroup;
  @Input() mode: ProductFormMode = 'create';
  @Input() isSubmitting = false;
  @Input() submitError: string | null = null;

  @Output() submitted = new EventEmitter<void>();
  @Output() resetForm = new EventEmitter<void>();

  get title(): string {
    return this.mode === 'create'
      ? 'Formulario de Registro'
      : 'Formulario de Edicion';
  }

  get submitLabel(): string {
    return this.mode === 'create' ? 'Agregar' : 'Guardar';
  }

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  getControl(name: ProductFieldName): AbstractControl | null {
    return this.form?.get(name) ?? null;
  }

  isInvalid(name: ProductFieldName): boolean {
    const control = this.getControl(name);

    if (!control) {
      return false;
    }

    if (
      name === 'date_revision' &&
      this.form?.hasError('revisionDateNotOneYearAfterRelease') &&
      (control.touched || control.dirty)
    ) {
      return true;
    }

    return control.invalid && (control.touched || control.dirty);
  }

  getErrorMessage(name: ProductFieldName): string | null {
    const control = this.getControl(name);

    if (!control) {
      return null;
    }

    if (control.hasError('required')) {
      return 'Este campo es requerido.';
    }

    if (control.hasError('minlength')) {
      const requiredLength = control.getError('minlength').requiredLength;
      return `Debe tener al menos ${requiredLength} caracteres.`;
    }

    if (control.hasError('maxlength')) {
      const requiredLength = control.getError('maxlength').requiredLength;
      return `Debe tener maximo ${requiredLength} caracteres.`;
    }

    if (control.hasError('productIdExists')) {
      return 'El ID ingresado ya existe.';
    }

    if (control.hasError('releaseDateInPast')) {
      return 'La fecha debe ser igual o mayor a la fecha actual.';
    }

    if (
      name === 'date_revision' &&
      this.form?.hasError('revisionDateNotOneYearAfterRelease')
    ) {
      return 'La fecha de revision debe ser exactamente un ano posterior.';
    }

    return null;
  }

  submit(): void {
    this.submitted.emit();
  }

  reset(): void {
    this.resetForm.emit();
  }
}
