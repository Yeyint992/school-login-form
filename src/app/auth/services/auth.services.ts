import { Injectable, signal, computed, inject, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  User
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID); // ✅ Inject platform
  private readonly apiUrl = 'http://localhost:3000/api/auth';

  private readonly userSignal = signal<User | null>(null);
  private readonly tokenSignal = signal<string | null>(null);
  private readonly loadingSignal = signal<boolean>(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  readonly isAuthenticated = computed(() => !!this.userSignal());
  readonly userRole = computed(() => this.userSignal()?.role);
  readonly userName = computed(() => this.userSignal()?.name);
  readonly userEmail = computed(() => this.userSignal()?.email);
  readonly tenantId = computed(() => this.userSignal()?.tenantId);

  constructor() {
    // ✅ Only access localStorage if running in browser
    if (isPlatformBrowser(this.platformId)) {
      this.loadStoredUser();
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => this.handleAuthResponse(response)),
      catchError(error => {
        this.errorSignal.set(error.error?.message || 'Login failed. Please check your credentials.');
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData).pipe(
      tap(response => this.handleAuthResponse(response)),
      catchError(error => {
        this.errorSignal.set(error.error?.message || 'Registration failed. Please try again.');
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    this.userSignal.set(null);
    this.tokenSignal.set(null);
    this.errorSignal.set(null);

    if (isPlatformBrowser(this.platformId)) { // ✅ Guard localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }

    this.router.navigate(['/auth/login']);
  }

  checkEmailAvailability(email: string): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiUrl}/check-email`, { email });
  }

  private handleAuthResponse(response: AuthResponse): void {
    this.userSignal.set(response.user);
    this.tokenSignal.set(response.token);

    if (isPlatformBrowser(this.platformId)) { // ✅ Guard localStorage
      localStorage.setItem('user', JSON.stringify(response.user));
      localStorage.setItem('token', response.token);
      localStorage.setItem('refreshToken', response.refreshToken);
    }

    this.loadingSignal.set(false);
  }

  private loadStoredUser(): void {
    // Already only called in browser
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      try {
        const user = JSON.parse(storedUser);
        this.userSignal.set(user);
        this.tokenSignal.set(storedToken);
      } catch {
        this.logout();
      }
    }
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  clearError(): void {
    this.errorSignal.set(null);
  }
}