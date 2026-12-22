import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DevenirConducteurComponent } from './devenir-conducteur.component';

describe('DevenirConducteurComponent', () => {
  let component: DevenirConducteurComponent;
  let fixture: ComponentFixture<DevenirConducteurComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevenirConducteurComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DevenirConducteurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
