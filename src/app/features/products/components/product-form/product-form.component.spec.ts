import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, Validators } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ProductFormComponent } from './product-form.component';
import { revisionDateOneYearAfterReleaseValidator } from '../../../../shared/validators/product-form.validators';

describe('ProductFormComponent', () => {
  let component: ProductFormComponent;
  let fixture: ComponentFixture<ProductFormComponent>;
  let formBuilder: FormBuilder;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductFormComponent, RouterTestingModule],
    }).compileComponents();

    formBuilder = TestBed.inject(FormBuilder);
    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;

    component.form = formBuilder.nonNullable.group(
      {
        id: formBuilder.nonNullable.control('', [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(10),
        ]),
        name: formBuilder.nonNullable.control('', [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(100),
        ]),
        description: formBuilder.nonNullable.control('', [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(200),
        ]),
        logo: formBuilder.nonNullable.control('', Validators.required),
        date_release: formBuilder.nonNullable.control('', Validators.required),
        date_revision: formBuilder.nonNullable.control('', Validators.required),
      },
      {
        validators: [revisionDateOneYearAfterReleaseValidator()],
      }
    );

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose create title by default', () => {
    expect(component.title).toBe('Formulario de Registro');
  });

  it('should expose edit title in edit mode', () => {
    component.mode = 'edit';

    expect(component.title).toBe('Formulario de Edicion');
  });

  it('should expose submit label according to mode', () => {
    expect(component.submitLabel).toBe('Agregar');

    component.mode = 'edit';

    expect(component.submitLabel).toBe('Guardar');
  });

  it('should emit submitted event', () => {
    spyOn(component.submitted, 'emit');

    component.submit();

    expect(component.submitted.emit).toHaveBeenCalled();
  });

  it('should emit reset event', () => {
    spyOn(component.resetForm, 'emit');

    component.reset();

    expect(component.resetForm.emit).toHaveBeenCalled();
  });

  it('should show required error message', () => {
    const control = component.getControl('id');

    control?.markAsTouched();

    expect(component.isInvalid('id')).toBeTrue();
    expect(component.getErrorMessage('id')).toBe('Este campo es requerido.');
  });

  it('should show minlength error message', () => {
    const control = component.getControl('id');

    control?.setValue('ab');
    control?.markAsTouched();

    expect(component.getErrorMessage('id')).toBe('Debe tener al menos 3 caracteres.');
  });

  it('should show maxlength error message', () => {
    const control = component.getControl('id');

    control?.setValue('abcdefghijkl');
    control?.markAsTouched();

    expect(component.getErrorMessage('id')).toBe('Debe tener maximo 10 caracteres.');
  });

  it('should show revision date error message', () => {
    component.form.patchValue({
      date_release: '2026-07-19',
      date_revision: '2026-07-20',
    });
    component.getControl('date_revision')?.markAsTouched();

    expect(component.getErrorMessage('date_revision')).toBe(
      'La fecha de revision debe ser exactamente un ano posterior.'
    );
  });
});

