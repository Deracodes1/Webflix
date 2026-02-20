import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaodingBar } from './laoding-bar';

describe('LaodingBar', () => {
  let component: LaodingBar;
  let fixture: ComponentFixture<LaodingBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LaodingBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LaodingBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
