// register/register.component.ts
import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.services';
import { PasswordStrengthComponent } from '../../shared/components/password-strength/password-strength.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PasswordStrengthComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Signals
  readonly currentStep = signal<number>(1);
  readonly showPassword = signal<boolean>(false);
  readonly showConfirmPassword = signal<boolean>(false);
  readonly acceptTerms = signal<boolean>(false);
  readonly isLoading = this.authService.loading;
  readonly error = this.authService.error;

  // Forms
  accountTypeForm: FormGroup;
  userDetailsForm: FormGroup;
  organizationForm: FormGroup;

  // Computed
  readonly showOrganizationStep = computed(() => 
    this.accountTypeForm?.get('tenantType')?.value !== 'individual'
  );

  readonly isEmailInvalid = computed(() => {
    const emailControl = this.userDetailsForm?.get('email');
    return emailControl?.invalid && (emailControl?.dirty || emailControl?.touched);
  });

  readonly isPasswordInvalid = computed(() => {
    const passwordControl = this.userDetailsForm?.get('password');
    return passwordControl?.invalid && (passwordControl?.dirty || passwordControl?.touched);
  });

  readonly doPasswordsMatch = computed(() => {
    const password = this.userDetailsForm?.get('password')?.value;
    const confirmPassword = this.userDetailsForm?.get('confirmPassword')?.value;
    return password === confirmPassword;
  });

  constructor() {
    this.accountTypeForm = this.fb.group({
      tenantType: ['', Validators.required]
    });

    this.userDetailsForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    this.organizationForm = this.fb.group({
      organizationName: ['', Validators.required],
      adminEmail: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    // No email availability check needed
  }

  ngOnDestroy(): void {
    this.authService.clearError();
  }

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update(value => !value);
  }

  getPasswordStrength(): number {
    const password = this.userDetailsForm.get('password')?.value || '';
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    return strength;
  }

  nextStep(): void {
    if (this.currentStep() === 1 && this.accountTypeForm.valid) {
      this.currentStep.set(2);
    } else if (this.currentStep() === 2 && this.userDetailsForm.valid) {
      if (this.showOrganizationStep()) {
        this.currentStep.set(3);
      } else {
        this.currentStep.set(4);
      }
    } else if (this.currentStep() === 3 && this.organizationForm.valid) {
      this.currentStep.set(4);
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update(step => step - 1);
    }
  }

  onSubmit(): void {
    if (!this.acceptTerms() || !this.userDetailsForm.valid || !this.accountTypeForm.valid) {
      return;
    }

    if (this.showOrganizationStep() && !this.organizationForm.valid) {
      return;
    }

    const registrationData: any = {
      name: this.userDetailsForm.value.name,
      email: this.userDetailsForm.value.email,
      password: this.userDetailsForm.value.password,
      confirmPassword: this.userDetailsForm.value.confirmPassword,
      tenantType: this.accountTypeForm.value.tenantType,
      role: this.accountTypeForm.value.tenantType === 'school' ? 'admin' : 
            this.accountTypeForm.value.tenantType === 'center' ? 'admin' : 'teacher'
    };

    if (this.showOrganizationStep()) {
      registrationData.organizationName = this.organizationForm.value.organizationName;
      registrationData.adminEmail = this.organizationForm.value.adminEmail;
    }

    this.authService.register(registrationData).subscribe({
      next: (response) => {
        // Auto login after successful registration
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Registration failed', error);
      }
    });
  }

  isStepValid(): boolean {
    switch (this.currentStep()) {
      case 1:
        return this.accountTypeForm.valid;
      case 2:
        return this.userDetailsForm.valid;
      case 3:
        return this.organizationForm.valid;
      case 4:
        return this.acceptTerms();
      default:
        return false;
    }
  }
}