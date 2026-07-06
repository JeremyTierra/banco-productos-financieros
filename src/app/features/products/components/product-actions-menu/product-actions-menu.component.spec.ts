import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductActionsMenuComponent } from './product-actions-menu.component';
import { FinancialProduct } from '../../../../core/models/financial-product.model';

describe('ProductActionsMenuComponent', () => {
  let component: ProductActionsMenuComponent;
  let fixture: ComponentFixture<ProductActionsMenuComponent>;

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
      imports: [ProductActionsMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductActionsMenuComponent);
    component = fixture.componentInstance;
    component.product = product;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle menu', () => {
    const event = new MouseEvent('click');
    spyOn(event, 'stopPropagation');

    component.toggleMenu(event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(component.isOpen).toBeTrue();
  });

  it('should emit edit product', () => {
    const event = new MouseEvent('click');
    spyOn(event, 'stopPropagation');
    spyOn(component.edit, 'emit');

    component.isOpen = true;
    component.editProduct(event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(component.isOpen).toBeFalse();
    expect(component.edit.emit).toHaveBeenCalledWith(product);
  });

  it('should emit delete product', () => {
    const event = new MouseEvent('click');
    spyOn(event, 'stopPropagation');
    spyOn(component.delete, 'emit');

    component.isOpen = true;
    component.deleteProduct(event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(component.isOpen).toBeFalse();
    expect(component.delete.emit).toHaveBeenCalledWith(product);
  });

  it('should close menu on document click', () => {
    component.isOpen = true;

    component.closeMenu();

    expect(component.isOpen).toBeFalse();
  });
});
