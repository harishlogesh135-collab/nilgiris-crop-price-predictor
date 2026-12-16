import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { AuthPage, UserProfile } from './types/auth';
import { clearSession, getActiveSessionUser } from './services/authService';
import { AuthLayout } from './components/AuthLayout';
import { WelcomeView } from './components/WelcomeView';
import { SignUpView } from './components/SignUpView';
import { LoginView } from './components/LoginView';
import { ForgotPasswordView } from './components/ForgotPasswordView';
import { HomeView } from './components/HomeView';

function resolveInitialPage(sessionUser: UserProfile | null): AuthPage {
  if (sessionUser) {
    return 'home';
  }
  const hash = window.location.hash.replace('#', '');
  if (hash === 'signup' || hash === 'login' || hash === 'forgot-password') {
    return hash;
  }
  // Protect #home from unauthenticated access
  return 'welcome';
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    getActiveSessionUser(),
  );
  const [currentPage, setCurrentPage] = useState<AuthPage>(() =>
    resolveInitialPage(getActiveSessionUser()),
  );
  const [homeNotice, setHomeNotice] = useState<string | null>(null);
  const [loginInfoBanner, setLoginInfoBanner] = useState<string | null>(null);

  // Sync URL hash and enforce protected navigation on hashchange
  useEffect(() => {
    const targetHash = `#${currentPage}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [currentPage]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as AuthPage;
      const activeUser = getActiveSessionUser();

      if (hash === 'home') {
        if (activeUser) {
          setCurrentUser(activeUser);
          setCurrentPage('home');
        } else {
          setCurrentUser(null);
          setCurrentPage('login');
          setLoginInfoBanner('Please log in to access the Crop Price Predictor Home page.');
        }
        return;
      }

      if (
        hash === 'welcome' ||
        hash === 'signup' ||
        hash === 'login' ||
        hash === 'forgot-password'
      ) {
        setCurrentPage(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page: AuthPage) => {
    if (page === 'home' && !currentUser) {
      setCurrentPage('login');
      setLoginInfoBanner('Please log in to access the Home page.');
      return;
    }
    if (page !== 'login') {
      setLoginInfoBanner(null);
    }
    setCurrentPage(page);
  };

  const handleSignUpSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setHomeNotice('Account created successfully!');
    setLoginInfoBanner(null);
    setCurrentPage('home');
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setHomeNotice(null);
    setLoginInfoBanner(null);
    setCurrentPage('home');
  };

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    setHomeNotice(null);
    setLoginInfoBanner('You have been logged out securely.');
    setCurrentPage('login');
  };

  // Protected Home Page (strictly guarded by authenticated currentUser)
  if (currentPage === 'home' && currentUser) {
    return (
      <motion.div
        key="home"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <HomeView
          user={currentUser}
          welcomeNotice={homeNotice}
          onDismissNotice={() => setHomeNotice(null)}
          onUserUpdated={(updatedUser) => setCurrentUser(updatedUser)}
          onLogout={handleLogout}
        />
      </motion.div>
    );
  }

  return (
    <AuthLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          {currentPage === 'welcome' && (
            <WelcomeView
              onNavigateLogin={() => navigateTo('login')}
              onNavigateSignUp={() => navigateTo('signup')}
            />
          )}

          {currentPage === 'signup' && (
            <SignUpView
              onSuccess={handleSignUpSuccess}
              onNavigateLogin={() => navigateTo('login')}
              onNavigateWelcome={() => navigateTo('welcome')}
            />
          )}

          {currentPage === 'login' && (
            <LoginView
              onSuccess={handleLoginSuccess}
              onNavigateSignUp={() => navigateTo('signup')}
              onNavigateForgotPassword={() => navigateTo('forgot-password')}
              onNavigateWelcome={() => navigateTo('welcome')}
              infoBanner={loginInfoBanner}
            />
          )}

          {currentPage === 'forgot-password' && (
            <ForgotPasswordView
              onSuccess={(message) => {
                setLoginInfoBanner(message);
                setCurrentPage('login');
              }}
              onNavigateLogin={() => navigateTo('login')}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </AuthLayout>
  );
}
