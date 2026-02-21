import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, map } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { environment } from '../Environments/environment';
import { User } from '../interfaces/movie.interface';

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = `${environment.apiUrl}/users`;

  // Initialize by reading from storage immediately
  private userSignal = signal<User | null>(this.getStoredUser());
  // Helper to get the current user object
  currentUser = computed(() => this.userSignal());
  // Automatically stays in sync with userSignal
  isLoggedIn = computed(() => !!this.currentUser());
  private getStoredUser() {
    const data = localStorage.getItem('user_data');
    return data ? JSON.parse(data) : null;
  }
  // this method is to test for edge cases for maybe scenarios of manual deletion of user
  // local storage
  checkAuthStatus(): boolean {
    const data = localStorage.getItem('user_data');
    if (!data && this.isLoggedIn()) {
      this.signOut();
      return false;
    }
    return this.isLoggedIn();
  }
  signUp(payload: SignUpPayload): Observable<User> {
    return this.http.post<User>(this.baseUrl, payload).pipe(
      tap((user) => {
        this.userSignal.set(user);
      }),
    );
  }

  signIn(email: string, password: string): Observable<User> {
    // json-server supports filtering by field — fetch user matching email
    return this.http.get<User[]>(`${this.baseUrl}?email=${email}`).pipe(
      map((users) => {
        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) throw new Error('Invalid credentials');
        return user;
      }),
      tap((user) => {
        this.userSignal.set(user);
        localStorage.setItem('user_data', JSON.stringify(this.currentUser()));
      }),
    );
  }
  //   const user = users.find(u => u.email === email && u.password === password);
  // if (!user) throw new Error('Invalid credentials');
  // ```
  // Then we manually check the password client side. If the array is empty OR the password doesn't match, `find` returns `undefined` and we throw an error which the component catches and shows "Invalid email or password".

  // That's exactly why it rejected the non-existent email — the array came back empty, `find` returned `undefined`, error was thrown. Working as expected.

  // ---

  // **Why this would never fly in a real backend**

  // Two big problems with this approach in production:

  // First — you're doing password comparison on the frontend. Anyone can open devtools, intercept the response and see all users with that email including their plain text password. Massive security hole.

  // Second — passwords should never be stored as plain text. In a real app they'd be hashed with `bcrypt` so even the database admin can't read them.

  // ---

  // **How it transitions to NestJS + PostgreSQL**

  // The Angular `signIn` call stays almost identical — you still POST credentials and get a user back. The difference is everything moves to the backend:
  // ```
  // Angular → POST /auth/login { email, password }
  //          ↓
  // NestJS  → finds user by email in PostgreSQL
  //         → compares password against bcrypt hash
  //         → if valid, generates a JWT token
  //         → returns { token, user }
  //          ↓
  // Angular → stores the JWT in memory or localStorage
  //         → attaches it to every request via an interceptor
  // POST instead of GET, backend does all the work
  // this.http.post<{ token: string, user: User }>('/auth/login', { email, password })
  signOut(): void {
    this.userSignal.set(null);
    localStorage.removeItem('user_data');
    this.router.navigate(['/']);
  }
}
