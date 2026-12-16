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
import { evaluatePassword, validateEmail } from '../utils/validation';
import { resetUserPassword } from '../services/authService';

interface ForgotPasswordViewProps {
  onSuccess: (message: string) => void;
  onNavigateLogin: () => void;
}

export const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({
  onSuccess,
  onNavigateLogin,
}) => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, newPassword: false });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailError = useMemo(() => validateEmail(email), [email]);
  const passwordEval = useMemo(() => evaluatePassword(newPassword), [newPassword]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setTouched({ email: true, newPassword: true });

    if (emailError || !passwordEval.isValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      await resetUserPassword({ email, newPassword });
      onSuccess('Password updated successfully. You can now log in with your new password.');
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to reset password. Please check your email address.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const requirements = [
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
          onClick={onNavigateLogin}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#246642] hover:text-[#123724] mb-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#246642] rounded"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Login</span>
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#123724]">
          Reset Password
        </h1>
        <p className="mt-1.5 text-sm text-[#4a6154]">
          Enter your registered email address and choose a strong new password.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="reset-email"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            Email Address
          </label>
          <input
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            placeholder="farmer@example.com"
            aria-invalid={Boolean(touched.email && emailError)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
              touched.email && emailError
                ? 'border-[#dc2626] focus:ring-[#dc2626]/20'
                : 'border-[#c8d4cb] focus:border-[#246642] focus:ring-[#246642]/20'
            }`}
          />
          {touched.email && emailError && (
            <p className="mt-1.5 text-xs font-medium text-[#b91c1c]">{emailError}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reset-password"
            className="block text-sm font-semibold text-[#13221a] mb-1.5"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="reset-password"
              name="newPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (!touched.newPassword) {
                  setTouched((prev) => ({ ...prev, newPassword: true }));
                }
                if (errorMsg) setErrorMsg(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, newPassword: true }))}
              placeholder="Enter a strong new password"
              className={`w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl bg-[#faf9f4] text-sm text-[#13221a] placeholder:text-[#7c9084] border transition-colors focus:outline-none focus:ring-2 ${
                touched.newPassword && !passwordEval.isValid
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

          {(newPassword.length > 0 || touched.newPassword) && (
            <ul className="grid grid-cols-1 gap-1 pt-2.5 text-xs">
              {requirements.map((req) => (
                <li
                  key={req.label}
                  className={`flex items-center gap-1.5 ${
                    req.met ? 'text-[#15803d]' : 'text-[#52685b]'
                  }`}
                >
                  {req.met ? (
                    <Check className="w-3.5 h-3.5 shrink-0 text-[#16a34a]" aria-hidden="true" />
                  ) : (
                    <X className="w-3.5 h-3.5 shrink-0 text-[#dc2626]" aria-hidden="true" />
                  )}
                  <span>{req.label}</span>
                </li>
              ))}
            </ul>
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
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Reset Password</span>
          )}
        </button>
      </form>
    </div>
  );
};
