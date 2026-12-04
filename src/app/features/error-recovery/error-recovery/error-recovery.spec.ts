import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorRecovery } from './error-recovery';

describe('ErrorRecovery', () => {
  let component: ErrorRecovery;
  let fixture: ComponentFixture<ErrorRecovery>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorRecovery]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ErrorRecovery);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
