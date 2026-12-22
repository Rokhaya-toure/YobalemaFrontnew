import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MesTrajetsComponent } from './mes-trajets.component';

describe('MesTrajetsComponent', () => {
  let component: MesTrajetsComponent;
  let fixture: ComponentFixture<MesTrajetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MesTrajetsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MesTrajetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
