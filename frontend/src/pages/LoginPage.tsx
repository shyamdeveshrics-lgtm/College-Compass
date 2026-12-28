import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AccountCategorySelector } from '../components/auth/AccountCategorySelector';
import { AuthAlert } from '../components/auth/AuthAlert';
import { BrandPanel } from '../components/auth/BrandPanel';
import { ForgotPasswordModal } from '../components/auth/ForgotPasswordModal';
import { LogoutBanner } from '../components/auth/LogoutBanner';
import {
  ArrowForwardIcon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
  PersonIcon,
  SpinnerIcon,
} from '../components/ui/Icons';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';
import type {
  AccountCategory,
  AuthAlertState,
  LoginFormErrors,
} from '../types/auth';

export function LoginPage() {
  const { user, login, logoutNotice, clearLogoutNotice } = useAuth();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] =
    useState<AccountCategory | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [alert, setAlert] = useState<AuthAlertState | null>(null);

  if (user) {
    return (
      <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} replace />
    );
  }

  const handleSelectCategory = (category: AccountCategory) => {
    setSelectedCategory(category);
    setAlert(null);
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    setAlert(null);
    clearLogoutNotice();

    const nextErrors: LoginFormErrors = {};
    const trimmedUsername = username.trim();

    if (!selectedCategory) {
      nextErrors.category = 'Please select Student or Admin before signing in.';
    }
    if (!trimmedUsername) {
      nextErrors.username = 'Username is required.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const authenticatedUser = await login({
        username: trimmedUsername,
        password,
        role: selectedCategory === 'admin' ? 'ADMIN' : 'STUDENT',
      });

      navigate(authenticatedUser.role === 'ADMIN' ? '/admin' : '/student', {
        replace: true,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setAlert({
          variant: error.status === 403 ? 'warning' : 'error',
          title:
            error.status === 403
              ? 'Incorrect Account Category'
              : error.status === 401
                ? 'Invalid Username or Password'
                : 'Sign In Failed',
          message: error.message,
        });
      } else {
        setAlert({
          variant: 'error',
          title: 'Sign In Failed',
          message: 'An unexpected error occurred. Please try again.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const usernamePlaceholder =
    selectedCategory === 'student'
      ? 'e.g. cc_stu_2026_014'
      : selectedCategory === 'admin'
        ? 'e.g. cc_admin'
        : 'Enter your assigned username';

  const usernameHint =
    selectedCategory === 'student'
      ? 'Enter the student username assigned by your counselor.'
      : selectedCategory === 'admin'
        ? 'Enter your administrator username.'
        : 'Select an account category above to see your username format.';

  const submitButtonLabel = isLoading
    ? 'Signing in...'
    : selectedCategory === 'student'
      ? 'Sign In as Student'
      : selectedCategory === 'admin'
        ? 'Sign In as Admin'
        : 'Sign In to Portal';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      <BrandPanel />

      <main className="lg:col-span-7 bg-light-surface p-gutter-md sm:p-gutter-xl lg:p-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-xl flex flex-col gap-gutter-lg">
          {logoutNotice && <LogoutBanner onDismiss={clearLogoutNotice} />}

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
            <header className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Welcome to College Compass
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Select your account category first, then enter the username and
                password assigned to you.
              </p>
            </header>

            <AccountCategorySelector
              selectedCategory={selectedCategory}
              error={errors.category}
              onSelect={handleSelectCategory}
            />

            {alert && <AuthAlert alert={alert} />}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="username"
                  className="font-label text-label-md text-light-on-surface"
                >
                  2. Assigned Username{' '}
                  <span className="text-light-error" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-light-on-surface-variant pointer-events-none">
                    <PersonIcon className="w-5 h-5" />
                  </span>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value);
                      if (errors.username) {
                        setErrors((prev) => ({ ...prev, username: undefined }));
                      }
                    }}
                    autoComplete="username"
                    placeholder={usernamePlaceholder}
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={
                      errors.username
                        ? 'username-hint username-error'
                        : 'username-hint'
                    }
                    className={`w-full pl-10 pr-gutter-md py-2.5 rounded bg-light-surface-container-lowest border text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:ring-2 focus:outline-none transition-colors duration-state-change ${
                      errors.username
                        ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                        : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                    }`}
                  />
                </div>
                <span
                  id="username-hint"
                  className="font-body text-body-sm text-light-on-surface-variant"
                >
                  {usernameHint}
                </span>
                {errors.username && (
                  <span
                    id="username-error"
                    role="alert"
                    className="font-body text-body-sm text-light-error"
                  >
                    {errors.username}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="password"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Password{' '}
                  <span className="text-light-error" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-light-on-surface-variant pointer-events-none">
                    <LockIcon className="w-5 h-5" />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    className={`w-full pl-10 pr-12 py-2.5 rounded bg-light-surface-container-lowest border text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:ring-2 focus:outline-none transition-colors duration-state-change ${
                      errors.password
                        ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                        : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2 p-1.5 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-state-change"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="w-5 h-5" />
                    ) : (
                      <EyeIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <span
                    id="password-error"
                    role="alert"
                    className="font-body text-body-sm text-light-error"
                  >
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-1">
                <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                  <input
                    id="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="w-4 h-4 rounded-sm border-light-outline accent-light-primary focus:ring-2 focus:ring-light-primary/30"
                  />
                  <span className="font-body text-body-sm text-light-on-surface">
                    Remember me on this device
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="font-label text-label-md text-light-primary hover:underline cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading && <SpinnerIcon className="w-5 h-5 animate-spin" />}
                <span>{submitButtonLabel}</span>
                {!isLoading && <ArrowForwardIcon className="w-5 h-5" />}
              </button>
            </form>

            <div className="pt-gutter-md border-t border-light-outline-variant flex items-start gap-gutter-sm">
              <InfoIcon className="w-4 h-4 text-light-on-surface-variant mt-0.5 shrink-0" />
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Student accounts are created and managed by College Compass
                counselors. Public registration is not available.
              </p>
            </div>
          </section>
        </div>
      </main>

      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
      />
    </div>
  );
}
