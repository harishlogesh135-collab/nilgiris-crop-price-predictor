import {
  ALLOWED_REGION,
  type AllowedRegion,
  type PasswordEvaluation,
  type PasswordStrengthLabel,
} from '../types/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateUserName(userName: string): string | null {
  const trimmed = userName.trim();
  if (!trimmed) {
    return 'User Name is required.';
  }
  if (trimmed.length < 2) {
    return 'User Name must be at least 2 characters.';
  }
  if (trimmed.length > 80) {
    return 'User Name must be 80 characters or fewer.';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email Address is required.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateRegion(region: string): region is AllowedRegion {
  return region === ALLOWED_REGION;
}

export function evaluatePassword(password: string): PasswordEvaluation {
  const minLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9\s]/.test(password);

  const checks = [minLength, hasUppercase, hasLowercase, hasNumber, hasSpecialChar];
  const score = checks.filter(Boolean).length;

  let strength: PasswordStrengthLabel = 'Weak';
  if (score === 5) {
    strength = 'Strong';
  } else if (score === 4) {
    strength = 'Good';
  } else if (score === 3) {
    strength = 'Fair';
  }

  const errors: string[] = [];
  if (!minLength) errors.push('At least 8 characters');
  if (!hasUppercase) errors.push('At least one uppercase letter');
  if (!hasLowercase) errors.push('At least one lowercase letter');
  if (!hasNumber) errors.push('At least one number');
  if (!hasSpecialChar) errors.push('At least one special character');

  return {
    isValid: score === 5,
    score,
    strength,
    requirements: {
      minLength,
      hasUppercase,
      hasLowercase,
      hasNumber,
      hasSpecialChar,
    },
    errors,
  };
}
