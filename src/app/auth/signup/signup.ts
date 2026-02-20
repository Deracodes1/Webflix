import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  showPassword = signal(false);
  isLoading = signal(false);
  apiError = signal('');

  signupForm = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.passwordMatchValidator },
  );

  private passwordMatchValidator(control: AbstractControl) {
    const password = control.get('password')?.value;
    const confirm = control.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordMismatch: true };
  }

  isInvalid(field: string): boolean {
    const control = this.signupForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  getFieldClass(field: string): string {
    const control = this.signupForm.get(field);
    if (control?.touched && control?.invalid) return 'border-red-600 focus:border-red-500';
    if (control?.touched && control?.valid) return 'border-green-600 focus:border-green-500';
    return 'border-gray-700 focus:border-red-600';
  }

  getError(field: string): string {
    const control = this.signupForm.get(field);
    if (control?.errors?.['required']) return 'This field is required';
    if (control?.errors?.['email']) return 'Enter a valid email address';
    if (control?.errors?.['minlength']) {
      const min = control.errors['minlength'].requiredLength;
      return `Must be at least ${min} characters`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.apiError.set('');

    const { name, email, password } = this.signupForm.value;

    this.authService
      .signUp({
        name: name!,
        email: email!,
        password: password!,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.router.navigate(['/']);
        },
        error: () => {
          this.isLoading.set(false);
          this.apiError.set('Something went wrong. Please try again.');
        },
      });
  }
  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }
}
