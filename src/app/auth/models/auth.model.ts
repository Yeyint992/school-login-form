// models/auth.model.ts
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  tenantType: 'school' | 'center' | 'individual';
  role?: 'admin' | 'teacher' | 'student';
  organizationName?: string;
  adminEmail?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
  tenant?: Tenant;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  tenantId: number;
  isActive: boolean;
  createdAt: Date;
}

export interface Tenant {
  id: number;
  name: string;
  type: string;
  status: 'pending' | 'active' | 'suspended';
  adminEmail: string;
}

export interface PasswordStrength {
  score: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  isLongEnough: boolean;
}