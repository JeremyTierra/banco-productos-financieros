import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductTableComponent } from './product-table.component';
import { FinancialProduct } from '../../../../core/models/financial-product.model';

describe('ProductTableComponent', () => {
  let component: ProductTableComponent;
  let fixture: ComponentFixture<ProductTableComponent>;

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
      imports: [ProductTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTableComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render product information', () => {
    component.products = [product];

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Tarjeta Credito');
    expect(compiled.textContent).toContain('Tarjeta de consumo bajo modalidad de credito');
    expect(compiled.textContent).toContain('19/07/2026');
    expect(compiled.textContent).toContain('19/07/2027');
  });

  it('should format date from API to table format', () => {
    expect(component.formatDate('2026-07-19')).toBe('19/07/2026');
  });

  it('should return original date when value is invalid', () => {
    expect(component.formatDate('invalid')).toBe('invalid');
  });

  it('should calculate initials', () => {
    expect(component.getProductInitials(product)).toBe('TC');
  });

  it('should emit edit event', () => {
    spyOn(component.editProduct, 'emit');

    component.onEditProduct(product);

    expect(component.editProduct.emit).toHaveBeenCalledWith(product);
  });

  it('should emit delete event', () => {
    spyOn(component.deleteProduct, 'emit');

    component.onDeleteProduct(product);

    expect(component.deleteProduct.emit).toHaveBeenCalledWith(product);
  });
});
