import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreerTrajetComponent } from './creer-trajet.component';

describe('CreerTrajetComponent', () => {
  let component: CreerTrajetComponent;
  let fixture: ComponentFixture<CreerTrajetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreerTrajetComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreerTrajetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
