export type AuthPage = 'welcome' | 'signup' | 'login' | 'forgot-password' | 'home';

export const ALLOWED_REGION = 'The Nilgiris' as const;
export type AllowedRegion = typeof ALLOWED_REGION;

export interface UserProfile {
  id: string;
  userName: string;
  email: string;
  region: AllowedRegion;
  createdAt: string;
}

export interface StoredUserRecord extends UserProfile {
  passwordHash: string;
  salt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  rememberMe: boolean;
  issuedAt: string;
}

export type PasswordStrengthLabel = 'Weak' | 'Fair' | 'Good' | 'Strong';

export interface PasswordRequirementsState {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

export interface PasswordEvaluation {
  isValid: boolean;
  score: number; // 0 to 5
  strength: PasswordStrengthLabel;
  requirements: PasswordRequirementsState;
  errors: string[];
}
