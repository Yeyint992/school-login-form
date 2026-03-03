// login/login.component.ts
import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.services';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Signals
  readonly showPassword = signal<boolean>(false);
  readonly rememberMe = signal<boolean>(false);
  readonly isLoading = this.authService.loading;
  readonly error = this.authService.error;

  // Form
  loginForm: FormGroup;

  // Subscriptions
  private subscription: Subscription | null = null;

  // Computed
  readonly isEmailInvalid = computed(() => {
    const emailControl = this.loginForm?.get('email');
    return emailControl?.invalid && (emailControl?.dirty || emailControl?.touched);
  });

  readonly isPasswordInvalid = computed(() => {
    const passwordControl = this.loginForm?.get('password');
    return passwordControl?.invalid && (passwordControl?.dirty || passwordControl?.touched);
  });

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.redirectBasedOnRole();
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.authService.clearError();
  }

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password, rememberMe } = this.loginForm.value;
    
    this.subscription = this.authService.login({ email, password, rememberMe }).subscribe({
      next: () => this.redirectBasedOnRole(),
      error: () => {
        this.loginForm.get('password')?.reset();
        this.loginForm.get('password')?.markAsUntouched();
      }
    });
  }

  fillDemoCredentials(role: 'admin' | 'teacher' | 'student'): void {
    const demos = {
      admin: { email: 'admin@demo.com', password: 'Demo@123' },
      teacher: { email: 'teacher@demo.com', password: 'Demo@123' },
      student: { email: 'student@demo.com', password: 'Demo@123' }
    };
    
    this.loginForm.patchValue(demos[role]);
  }

  private redirectBasedOnRole(): void {
    const role = this.authService.userRole();
    const routes: Record<string, string[]> = {
      admin: ['/admin', 'dashboard'],
      teacher: ['/teacher', 'dashboard'],
      student: ['/student', 'dashboard']
    };
    
    const route = routes[role || 'student'] || ['/dashboard'];
    this.router.navigate(route);
  }
}