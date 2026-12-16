import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { validateEmail } from '../utils/validation';
import { loginUser } from '../services/authService';
import type { UserProfile } from '../types/auth';

interface LoginViewProps {
  onSuccess: (user: UserProfile) => void;
  onNavigateSignUp: () => void;
  onNavigateForgotPassword: () => void;
  onNavigateWelcome: () => void;
  infoBanner?: string | null;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onSuccess,
  onNavigateSignUp,
  onNavigateForgotPassword,
  onNavigateWelcome,
  infoBanner,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const emailError = useMemo(() => validateEmail(email), [email]);
  const passwordError = useMemo(
    () => (!password ? 'Password is required.' : null),
    [password],
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    setTouched({ email: true, password: true });

    if (emailError || passwordError) {
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser({
        email,
        password,
        rememberMe,
      });
      onSuccess(user);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Invalid email or password. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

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
          Welcome Back
        </h1>
        <p className="mt-1.5 text-sm text-[#4a6154]">
          Sign in to access your Nilgiris Crop Price Predictor account.
        </p>
      </div>

      {infoBanner && (
        <div
          role="status"
          className="mb-5 p-3.5 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-sm"
        >
          {infoBanner}
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email Address */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (authError) setAuthError(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            placeholder="farmer@example.com"
            aria-invalid={Boolean(touched.email && emailError)}
            aria-describedby={touched.email && emailError ? 'login-email-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
              touched.email && emailError
                ? 'border-[#dc2626] focus:ring-[#dc2626]/20'
                : 'border-[#c8d4cb] focus:border-[#246642] focus:ring-[#246642]/20'
            }`}
          />
          {touched.email && emailError && (
            <p id="login-email-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
              {emailError}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (authError) setAuthError(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="Enter your password"
              aria-invalid={Boolean(touched.password && passwordError)}
              aria-describedby={touched.password && passwordError ? 'login-password-error' : undefined}
              className={`w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
                touched.password && passwordError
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
          {touched.password && passwordError && (
            <p id="login-password-error" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
              {passwordError}
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label className="inline-flex items-center gap-2 text-sm text-[#2d4438] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-[#8ca094] text-[#14532d] accent-[#14532d] cursor-pointer"
            />
            <span>Remember Me</span>
          </label>

          <button
            type="button"
            onClick={onNavigateForgotPassword}
            className="text-sm font-medium text-[#246642] hover:text-[#123724] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[46px] mt-2 px-5 py-3 rounded-xl bg-[#14532d] hover:bg-[#123724] disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532d]"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Signing In...</span>
            </>
          ) : (
            <span>Login</span>
          )}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#ece9dd] text-sm text-center text-[#4a6154]">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onNavigateSignUp}
          className="font-semibold text-[#14532d] hover:text-[#246642] underline underline-offset-4 cursor-pointer"
        >
          Create Account
        </button>
      </p>
    </div>
  );
};
