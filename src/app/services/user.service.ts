import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../Environments/environment';
import { User } from '../interfaces/movie.interface';

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
  avatar_url: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/users`;

  signUp(payload: SignUpPayload): Observable<User> {
    return this.http.post<User>(this.baseUrl, payload);
  }
}
