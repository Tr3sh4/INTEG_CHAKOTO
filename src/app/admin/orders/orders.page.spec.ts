import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminOrdersPage } from './orders.page';  // Fixed: Changed from OrdersPage to AdminOrdersPage

describe('AdminOrdersPage', () => {  // Fixed: Changed describe name
  let component: AdminOrdersPage;    // Fixed: Changed type
  let fixture: ComponentFixture<AdminOrdersPage>;  // Fixed: Changed type

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminOrdersPage);  // Fixed: Changed component name
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});