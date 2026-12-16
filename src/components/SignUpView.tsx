import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  X,
} from 'lucide-react';
import { ALLOWED_REGION } from '../types/auth';
import {
  evaluatePassword,
  validateEmail,
  validateRegion,
  validateUserName,
} from '../utils/validation';
import { registerUser } from '../services/authService';
import type { UserProfile } from '../types/auth';

interface SignUpViewProps {
  onSuccess: (user: UserProfile) => void;
  onNavigateLogin: () => void;
  onNavigateWelcome: () => void;
}

export const SignUpView: React.FC<SignUpViewProps> = ({
  onSuccess,
  onNavigateLogin,
  onNavigateWelcome,
}) => {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [region, setRegion] = useState<string>(ALLOWED_REGION);

  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<{
    userName: boolean;
    email: boolean;
    password: boolean;
    region: boolean;
  }>({
    userName: false,
    email: false,
    password: false,
    region: false,
  });

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userNameError = useMemo(() => validateUserName(userName), [userName]);
  const emailError = useMemo(() => validateEmail(email), [email]);
  const passwordEval = useMemo(() => evaluatePassword(password), [password]);
  const regionValid = useMemo(() => validateRegion(region), [region]);

  const strengthColorClass = useMemo(() => {
    switch (passwordEval.strength) {
      case 'Strong':
        return 'bg-[#16a34a]';
      case 'Good':
        return 'bg-[#2d7d50]';
      case 'Fair':
        return 'bg-[#d97706]';
      default:
        return 'bg-[#dc2626]';
    }
  }, [passwordEval.strength]);

  const strengthTextClass = useMemo(() => {
    switch (passwordEval.strength) {
      case 'Strong':
        return 'text-[#15803d]';
      case 'Good':
        return 'text-[#246642]';
      case 'Fair':
        return 'text-[#b45309]';
      default:
        return 'text-[#b91c1c]';
    }
  }, [passwordEval.strength]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    setTouched({
      userName: true,
      email: true,
      password: true,
      region: true,
    });

    if (userNameError || emailError || !passwordEval.isValid || !regionValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await registerUser({
        userName,
        email,
        password,
        region,
      });
      onSuccess(user);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const requirementItems = [
    { label: 'Minimum 8 characters', met: passwordEval.requirements.minLength },
    { label: 'At least one uppercase letter', met: passwordEval.requirements.hasUppercase },
    { label: 'At least one lowercase letter', met: passwordEval.requirements.hasLowercase },
    { label: 'At least one number', met: passwordEval.requirements.hasNumber },
    { label: 'At least one special character', met: passwordEval.requirements.hasSpecialChar },
  ];

  return (
    <div className="bg-white border border-[#e2dfd2] rounded-2xl p-6 sm:p-8 shadow-xs">
      <div className="mb-6">
        <button
          type="button"
          onClick={onNavigateWelcome}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#246642] hover:text-[#123724] mb-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#246642] rounded"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Welcome</span>
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#123724]">
          Create Account
        </h1>
        <p className="mt-1.5 text-sm text-[#4a6154]">
          Register as a Nilgiris grower to access crop price predictions.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Field 1: User Name */}
        <div>
          <label
            htmlFor="signup-username"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            User Name
          </label>
          <input
            id="signup-username"
            name="userName"
            type="text"
            autoComplete="name"
            required
            value={userName}
            onChange={(e) => {
              setUserName(e.target.value);
              if (submitError) setSubmitError(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, userName: true }))}
            placeholder="Enter your full name"
            aria-invalid={Boolean(touched.userName && userNameError)}
            aria-describedby={touched.userName && userNameError ? 'signup-username-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
              touched.userName && userNameError
                ? 'border-[#dc2626] focus:ring-[#dc2626]/20'
                : 'border-[#c8d4cb] focus:border-[#246642] focus:ring-[#246642]/20'
            }`}
          />
          {touched.userName && userNameError && (
            <p id="signup-username-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
              {userNameError}
            </p>
          )}
        </div>

        {/* Field 2: Email Address */}
        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            Email Address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (submitError) setSubmitError(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            placeholder="farmer@example.com"
            aria-invalid={Boolean(touched.email && emailError)}
            aria-describedby={touched.email && emailError ? 'signup-email-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
              touched.email && emailError
                ? 'border-[#dc2626] focus:ring-[#dc2626]/20'
                : 'border-[#c8d4cb] focus:border-[#246642] focus:ring-[#246642]/20'
            }`}
          />
          {touched.email && emailError && (
            <p id="signup-email-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
              {emailError}
            </p>
          )}
        </div>

        {/* Field 3: Create Password */}
        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            Create Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (!touched.password) {
                  setTouched((prev) => ({ ...prev, password: true }));
                }
                if (submitError) setSubmitError(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="Create a strong password"
              aria-invalid={Boolean(touched.password && !passwordEval.isValid)}
              aria-describedby="signup-password-guidance"
              className={`w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
                touched.password && !passwordEval.isValid
                  ? 'border-[#dc2626] focus:ring-[#dc2626]/20'
                  : 'border-[#c8d4cb] focus:border-[#246642] focus:ring-[#246642]/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#4a6154] hover:text-[#123724] hover:bg-[#e5e2d5]/60 transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Password Strength Indicator */}
          {(password.length > 0 || touched.password) && (
            <div id="signup-password-guidance" className="mt-2.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#4a6154] font-medium">Password strength</span>
                <span className={`font-semibold tabular-nums ${strengthTextClass}`}>
                  {password.length === 0 ? 'Required' : passwordEval.strength} ({passwordEval.score}/5)
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((segment) => (
                  <div
                    key={segment}
                    className={`h-1.5 rounded-full transition-colors ${
                      passwordEval.score >= segment ? strengthColorClass : 'bg-[#e5e2d5]'
                    }`}
                  />
                ))}
              </div>

              {/* Password Requirement Validation Messages */}
              <ul className="grid grid-cols-1 gap-1 pt-1 text-xs">
                {requirementItems.map((req) => (
                  <li
                    key={req.label}
                    className={`flex items-center gap-1.5 ${
                      req.met
                        ? 'text-[#15803d]'
                        : touched.password && password.length === 0
                        ? 'text-[#b91c1c]'
                        : 'text-[#52685b]'
                    }`}
                  >
                    {req.met ? (
                      <Check className="w-3.5 h-3.5 shrink-0 text-[#16a34a]" aria-hidden="true" />
                    ) : (
                      <X
                        className={`w-3.5 h-3.5 shrink-0 ${
                          touched.password ? 'text-[#dc2626]' : 'text-[#8ca094]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{req.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Field 4: Region (Strictly "The Nilgiris" only) */}
        <div>
          <label
            htmlFor="signup-region"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            Region
          </label>
          <select
            id="signup-region"
            name="region"
            required
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, region: true }))}
            aria-invalid={Boolean(touched.region && !regionValid)}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] text-sm font-medium text-[#13221a] border border-[#c8d4cb] focus:border-[#246642] focus:outline-none focus:ring-2 focus:ring-[#246642]/20 cursor-pointer"
          >
            <option value={ALLOWED_REGION}>{ALLOWED_REGION}</option>
          </select>
          {!regionValid && touched.region && (
            <p className="mt-1.5 text-xs font-medium text-[#b91c1c]">
              Region must be &ldquo;{ALLOWED_REGION}&rdquo;.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[46px] mt-2 px-5 py-3 rounded-xl bg-[#14532d] hover:bg-[#123724] disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532d]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#ece9dd] text-sm text-center text-[#4a6154]">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onNavigateLogin}
          className="font-semibold text-[#14532d] hover:text-[#246642] underline underline-offset-4 cursor-pointer"
        >
          Login
        </button>
      </p>
    </div>
  );
};
