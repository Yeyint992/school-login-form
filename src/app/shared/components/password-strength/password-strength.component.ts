// shared/components/password-strength/password-strength.component.ts
import { Component, Input, signal, computed, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-password-strength',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './password-strength.component.html',
  styleUrls: ['./password-strength.component.css']
})
export class PasswordStrengthComponent implements OnInit, OnChanges {
  @Input() password: string = '';

  readonly strengthScore = signal<number>(0);
  readonly requirements = signal([
    { label: 'At least 8 characters', met: false, icon: '🔒' },
    { label: 'Contains lowercase letter', met: false, icon: 'a' },
    { label: 'Contains uppercase letter', met: false, icon: 'A' },
    { label: 'Contains number', met: false, icon: '1' },
    { label: 'Contains special character', met: false, icon: '!' }
  ]);

  readonly strengthText = computed(() => {
    const score = this.strengthScore();
    if (score === 0) return 'Enter password';
    if (score <= 2) return 'Weak';
    if (score <= 3) return 'Medium';
    if (score <= 4) return 'Strong';
    return 'Very Strong';
  });

  readonly strengthColor = computed(() => {
    const score = this.strengthScore();
    if (score === 0) return 'var(--gray-400)';
    if (score <= 2) return 'var(--error)';
    if (score <= 3) return 'var(--warning)';
    if (score <= 4) return 'var(--success)';
    return 'var(--primary-600)';
  });

  readonly strengthWidth = computed(() => {
    return (this.strengthScore() / 5) * 100;
  });

  ngOnInit(): void {
    this.checkStrength();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['password']) {
      this.checkStrength();
    }
  }

  private checkStrength(): void {
    if (!this.password) {
      this.strengthScore.set(0);
      this.resetRequirements();
      return;
    }

    let score = 0;
    const requirements = this.requirements();

    // Check length
    const hasLength = this.password.length >= 8;
    requirements[0].met = hasLength;
    if (hasLength) score++;

    // Check lowercase
    const hasLower = /[a-z]/.test(this.password);
    requirements[1].met = hasLower;
    if (hasLower) score++;

    // Check uppercase
    const hasUpper = /[A-Z]/.test(this.password);
    requirements[2].met = hasUpper;
    if (hasUpper) score++;

    // Check number
    const hasNumber = /[0-9]/.test(this.password);
    requirements[3].met = hasNumber;
    if (hasNumber) score++;

    // Check special character
    const hasSpecial = /[^a-zA-Z0-9]/.test(this.password);
    requirements[4].met = hasSpecial;
    if (hasSpecial) score++;

    this.strengthScore.set(score);
    this.requirements.set(requirements);
  }

  private resetRequirements(): void {
    const requirements = this.requirements().map(req => ({
      ...req,
      met: false
    }));
    this.requirements.set(requirements);
  }
}