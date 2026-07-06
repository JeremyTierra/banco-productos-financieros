import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteProductModalComponent } from './delete-product-modal.component';
import { FinancialProduct } from '../../../../core/models/financial-product.model';

describe('DeleteProductModalComponent', () => {
  let component: DeleteProductModalComponent;
  let fixture: ComponentFixture<DeleteProductModalComponent>;

  const product: FinancialProduct = {
    id: 'trj-crd',
    name: 'Tarjeta Credito',
    description: 'Tarjeta de consumo bajo modalidad de credito',
    logo: '',
    date_release: '2026-07-19',
    date_revision: '2027-07-19',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteProductModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteProductModalComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render product name when product is provided', () => {
    component.product = product;

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Tarjeta Credito');
    expect(compiled.textContent).toContain('Cancelar');
    expect(compiled.textContent).toContain('Confirmar');
  });

  it('should emit cancelled when cancel is clicked', () => {
    spyOn(component.cancelled, 'emit');

    component.cancel();

    expect(component.cancelled.emit).toHaveBeenCalled();
  });

  it('should not cancel while deleting', () => {
    spyOn(component.cancelled, 'emit');

    component.isDeleting = true;
    component.cancel();

    expect(component.cancelled.emit).not.toHaveBeenCalled();
  });

  it('should emit confirmed with product', () => {
    spyOn(component.confirmed, 'emit');

    component.product = product;
    component.confirm();

    expect(component.confirmed.emit).toHaveBeenCalledWith(product);
  });

  it('should not confirm while deleting', () => {
    spyOn(component.confirmed, 'emit');

    component.product = product;
    component.isDeleting = true;
    component.confirm();

    expect(component.confirmed.emit).not.toHaveBeenCalled();
  });
});
