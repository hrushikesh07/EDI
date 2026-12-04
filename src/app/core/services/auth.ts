import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, User } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<User | null>(this.loadUser());

  private loadUser(): User | null {
    try {
      const raw = localStorage.getItem('ediflow_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  login(body: LoginRequest) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, body).pipe(
      tap(res => {
        localStorage.setItem('ediflow_token', res.access_token);
        localStorage.setItem('ediflow_user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  logout() {
    localStorage.removeItem('ediflow_token');
    localStorage.removeItem('ediflow_user');
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('ediflow_token');
  }
}