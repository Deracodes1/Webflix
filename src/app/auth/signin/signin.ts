import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signin.html',
  styleUrl: './signin.css',
})
export class SigninComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  showPassword = signal(false);
  isLoading = signal(false);
  apiError = signal('');

  signinForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  isInvalid(field: string): boolean {
    const control = this.signinForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  getFieldClass(field: string): string {
    const control = this.signinForm.get(field);
    if (control?.touched && control?.invalid) return 'border-red-600 focus:border-red-500';
    if (control?.touched && control?.valid) return 'border-green-600 focus:border-green-500';
    return 'border-gray-700 focus:border-red-600';
  }

  getError(field: string): string {
    const control = this.signinForm.get(field);
    if (control?.errors?.['required']) return 'This field is required';
    if (control?.errors?.['email']) return 'Enter a valid email address';
    if (control?.errors?.['minlength']) {
      const min = control.errors['minlength'].requiredLength;
      return `Must be at least ${min} characters`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.signinForm.invalid) {
      this.signinForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.apiError.set('');

    const { email, password } = this.signinForm.value;

    this.authService.signIn(email!, password!).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/']);
      },
      error: () => {
        this.isLoading.set(false);
        this.apiError.set('Invalid email or password. Please try again.');
      },
    });
  }
  togglePassword() {
    this.showPassword.update((v) => !v);
  }
}
