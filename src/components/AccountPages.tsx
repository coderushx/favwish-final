import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Trash2, Gift, MapPin, Crown, Key, UserCheck, Clock, ShieldCheck, Mail, User, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { Product } from '../types';
import { auth } from '../lib/firebase';
import { sendPasswordResetEmail, sendEmailVerification } from 'firebase/auth';
import { ROYAL_EASE, ROYAL_SPRING, fadeUpVariants, staggerGridVariants } from '../lib/motion';
import { sanitizeImageUrl, sanitizeText } from '../lib/sanitize';

export const AccountPages: React.FC = () => {
  const {
    currentUser,
    orders,
    addresses,
    wishlist,
    login,
    signup,
    loginWithGoogle,
    loginAsDemo,
    logout,
    updateUserProfile,
    deleteAddress,
    addAddress,
    toggleWishlist,
    addToCart,
    viewProduct,
    setPage,
    clearOrders,
    isAdmin,
    adminPasscodeConfigured,
    adminPasscodeClaimed,
    claimAdminPasscode,
    unlockAdminPasscode,
    lockAdminSession,
    t,
    tCategory
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'orders' | 'addresses' | 'wishlist'>('profile');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser.name || '');
  const [editPhone, setEditPhone] = useState(currentUser.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [addressPhone, setAddressPhone] = useState('');
  const [wishlistNotice, setWishlistNotice] = useState<string | null>(null);

  const [adminPasscodeInput, setAdminPasscodeInput] = useState('');
  const [showAdminPasscode, setShowAdminPasscode] = useState(false);
  const [adminActionLoading, setAdminActionLoading] = useState(false);
  const [adminNotice, setAdminNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    const cleanEmail = sanitizeText(email, 160).toLowerCase();
    const cleanPassword = password;
    const cleanName = sanitizeText(name, 80);
    try {
      if (authMode === 'login') {
        await login(cleanEmail, cleanPassword);
      } else if (authMode === 'signup') {
        try {
          await signup(cleanEmail, cleanPassword, cleanName || cleanEmail.split('@')[0] || 'Valued Patron');
        } catch (signupErr: unknown) {
          const code = (signupErr as { code?: string })?.code;
          if (code === 'auth/email-already-in-use') {
            try {
              await login(cleanEmail, cleanPassword);
              setPage('home');
              return;
            } catch {
              setAuthMode('login');
              setAuthError(`This email (${cleanEmail}) is already registered. Please enter your password to Sign In, or click "Reset Password" below.`);
              return;
            }
          }
          throw signupErr;
        }
      }
      setPage('home');
    } catch (error: unknown) {
      const errObj = error as { code?: string; message?: string };
      console.warn('Auth response:', errObj.code || errObj.message);
      let message = 'Authentication failed. Please check your credentials and try again.';
      switch (errObj.code) {
        case 'auth/invalid-api-key':
        case 'auth/api-key-not-valid':
          message = 'Firebase API Key is currently unconfigured. Use "Log In as Demo User" below for instant access.';
          break;
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
        case 'auth/invalid-login-credentials':
          message = authMode === 'login'
            ? 'Incorrect email or password. If you do not have an account yet, switch to Register below.'
            : 'Invalid credentials provided. Please verify your email and password.';
          break;
        case 'auth/user-not-found':
          message = 'No account registered with this email yet. Click Register below to create your account.';
          break;
        case 'auth/email-already-in-use':
          setAuthMode('login');
          message = `This email (${cleanEmail}) is already registered. Please enter your password to Sign In.`;
          break;
        case 'auth/invalid-email':
          message = 'Please enter a valid email address (e.g. name@example.com).';
          break;
        case 'auth/unauthorized-domain':
          message = 'This domain is not yet authorized for OAuth. Please use Email/Password sign-in or Demo User below.';
          break;
        case 'auth/operation-not-allowed':
          message = 'This sign-in method is currently disabled in Firebase Console. Use Demo User below for instant access.';
          break;
        case 'auth/weak-password':
          message = 'Password should be at least 6 characters long.';
          break;
        case 'auth/cancelled-popup-request':
        case 'auth/popup-closed-by-user':
          message = 'The sign-in popup was closed before completing.';
          break;
        case 'auth/popup-blocked':
          message = 'The sign-in popup was blocked by your browser. Please allow popups or use Email/Password sign-in.';
          break;
        default:
          message = errObj.message || message;
      }
      setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = sanitizeText(email, 160).toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Please enter your email address above to receive a password reset link.');
      return;
    }
    setSendingReset(true);
    setAuthError(null);
    setResetSent(false);

    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setResetSent(true);
    } catch (err: unknown) {
      const errObj = err as { code?: string; message?: string };
      console.warn('Password reset error:', errObj.code || errObj.message);
      setAuthError('Failed to send password reset link: ' + (errObj.message || 'Please check email address.'));
    } finally {
      setSendingReset(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeText(editName, 80);
    const safePhone = sanitizeText(editPhone, 30);
    if (!safeName) return;
    setProfileSaving(true);
    try {
      await updateUserProfile(safeName, safePhone);
      setProfileSaved(true);
      setEditingProfile(false);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      console.error('Profile save error:', err);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeText(fullName, 100);
    const safeStreet = sanitizeText(streetAddress, 200);
    const safeCity = sanitizeText(city, 80);
    const safeState = sanitizeText(state, 80);
    const safeZip = sanitizeText(zipCode, 20);
    const safePhone = sanitizeText(addressPhone, 30);

    if (!safeName || !safeStreet || !safeCity || !safeState || !safeZip || !safePhone) return;

    addAddress({
      name: safeName,
      street: safeStreet,
      city: safeCity,
      state: safeState,
      zipCode: safeZip,
      phone: safePhone,
      isDefault: addresses.length === 0
    });

    setFullName('');
    setStreetAddress('');
    setCity('');
    setState('');
    setZipCode('');
    setAddressPhone('');
    setAddressFormOpen(false);
  };

  const handleWishlistAddToCart = (prod: Product) => {
    addToCart(prod, 1, {});
    setWishlistNotice(`${prod.name} added to your bag.`);
    setTimeout(() => setWishlistNotice(null), 3500);
  };

  const handleAdminPasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = adminPasscodeInput;
    if (!candidate) return;
    setAdminActionLoading(true);
    setAdminNotice(null);
    const shouldClaim = !adminPasscodeConfigured && !adminPasscodeClaimed;
    const result = shouldClaim
      ? await claimAdminPasscode(candidate)
      : await unlockAdminPasscode(candidate);
    setAdminPasscodeInput('');
    setAdminActionLoading(false);
    if (result.success) {
      setAdminNotice({
        type: 'ok',
        text: shouldClaim
          ? 'Store Admin passcode configured and editing controls unlocked.'
          : 'Store Admin controls unlocked for this session.',
      });
    } else {
      setAdminNotice({
        type: 'error',
        text: result.error || 'Could not verify Store Admin passcode.',
      });
    }
  };

  const handleLockAdmin = async () => {
    setAdminActionLoading(true);
    setAdminNotice(null);
    await lockAdminSession();
    setAdminActionLoading(false);
    setAdminNotice({
      type: 'ok',
      text: 'Passcode admin session locked. (Note: verified owner Firebase accounts retain admin access while signed in.)',
    });
  };

  const renderStoreAdminPanel = () => {
    const needsInitialClaim = !adminPasscodeConfigured && !adminPasscodeClaimed;
    return (
      <div
        id="admin-access-panel"
        className="bg-brand-ivory rounded-sm border border-brand-gold/60 p-6 flex flex-col gap-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-pink/60 pb-3">
          <div className="flex items-center gap-2">
            <Crown size={16} className="text-brand-gold" />
            <h3 className="font-serif font-semibold text-lg text-brand-maroon">
              {t('storeAdminAccess')}
            </h3>
          </div>
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm border ${
              isAdmin
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-brand-blush text-brand-muted border-brand-pink'
            }`}
          >
            {isAdmin ? 'Admin Access Active' : 'Patron View Only'}
          </span>
        </div>

        <p className="text-xs text-brand-muted leading-relaxed">
          Product creation, custom slot curation, and photo replacement are restricted to verified Store Admins. Sign in with your verified owner account (<strong className="text-brand-maroon font-mono">monafate406@gmail.com</strong>) or unlock with the Store Admin passcode below.
        </p>

        <AnimatePresence>
          {adminNotice && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-3 rounded-sm border text-xs font-medium flex items-center gap-2 ${
                adminNotice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-brand-blush border-brand-rose/40 text-brand-maroon'
              }`}
            >
              {adminNotice.type === 'ok' ? (
                <ShieldCheck size={14} className="text-emerald-700 shrink-0" />
              ) : (
                <ShieldAlert size={14} className="text-brand-rose shrink-0" />
              )}
              <span>{adminNotice.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {isAdmin ? (
          <div className="bg-brand-blush/50 border border-brand-pink rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-brand-maroon">
              <strong className="block font-semibold">Editable Storefront Controls Unlocked</strong>
              <span className="text-brand-muted">
                You can now add products, configure custom slots, and upload product photos.
              </span>
            </div>
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={handleLockAdmin}
              disabled={adminActionLoading}
              className="px-4 py-2 rounded-sm border border-brand-rose/50 bg-brand-ivory hover:bg-brand-blush text-brand-rose font-semibold text-xs cursor-pointer transition-colors shrink-0 disabled:opacity-60"
            >
              Lock Admin Access
            </motion.button>
          </div>
        ) : (
          <form onSubmit={handleAdminPasscodeSubmit} className="flex flex-col gap-3 text-xs">
            <div className="flex flex-col gap-1">
              <label className="text-brand-maroon font-semibold uppercase text-[10px] tracking-wider">
                {needsInitialClaim ? 'Set Initial Store Admin Passcode (min 8 characters)' : 'Store Admin Passcode'}
              </label>
              <div className="relative">
                <input
                  type={showAdminPasscode ? 'text' : 'password'}
                  required
                  minLength={needsInitialClaim ? 8 : 1}
                  maxLength={128}
                  value={adminPasscodeInput}
                  onChange={(e) => setAdminPasscodeInput(e.target.value)}
                  placeholder={needsInitialClaim ? 'Choose a strong 8+ character passcode' : 'Enter Store Admin passcode'}
                  className="w-full px-3.5 py-2.5 pl-9 pr-10 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold font-mono"
                />
                <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
                <button
                  type="button"
                  onClick={() => setShowAdminPasscode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-maroon transition-colors cursor-pointer p-1"
                  aria-label={showAdminPasscode ? 'Hide passcode' : 'Show passcode'}
                >
                  {showAdminPasscode ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={adminActionLoading}
              id="unlock-store-admin-button"
              className="bg-brand-maroon hover:bg-brand-wine disabled:opacity-60 text-brand-gold-light font-semibold py-2.5 px-5 rounded-sm border border-brand-gold/50 transition-colors cursor-pointer self-start text-xs uppercase tracking-wider"
            >
              {adminActionLoading
                ? 'Verifying...'
                : needsInitialClaim
                  ? 'Claim & Unlock Admin'
                  : 'Unlock Store Admin'}
            </motion.button>
          </form>
        )}
      </div>
    );
  };

  if (!currentUser.loggedIn) {
    return (
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="max-w-md mx-auto px-4 py-16 font-sans"
        id="auth-forms"
      >
        <div className="bg-brand-ivory rounded-sm border border-brand-pink p-8 shadow-lg flex flex-col gap-6 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-brand-maroon"></div>

          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.2em] text-brand-gold font-semibold mb-1">
              {t('patronRegistry')}
            </p>
            <h2 className="font-serif font-semibold text-2xl text-brand-maroon tracking-tight">
              {authMode === 'login' ? t('signInTitle') : t('createAccountTitle')}
            </h2>
            <p className="text-xs text-brand-muted mt-1.5">
              {authMode === 'login'
                ? 'Access your saved keepsakes, order history, and personal address book.'
                : 'Register to save delivery profiles and preserve your gifting wishlist.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-brand-blush p-1 rounded-sm border border-brand-pink text-xs font-semibold text-brand-muted">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(null); }}
              className={`py-2 px-1 rounded-sm text-center transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                authMode === 'login' ? 'bg-brand-maroon text-brand-cream' : 'hover:text-brand-maroon'
              }`}
            >
              <Mail size={13} /> {t('signIn')}
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setAuthError(null); }}
              className={`py-2 px-1 rounded-sm text-center transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                authMode === 'signup' ? 'bg-brand-maroon text-brand-cream' : 'hover:text-brand-maroon'
              }`}
            >
              <User size={13} /> {t('register')}
            </button>
          </div>

          <AnimatePresence>
            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-brand-blush border border-brand-rose/40 p-4 rounded-sm flex flex-col gap-2.5 text-xs text-brand-maroon leading-relaxed whitespace-pre-line"
              >
                <div className="font-semibold flex items-center gap-1.5 text-brand-maroon">
                  <ShieldAlert size={14} className="shrink-0 text-brand-rose" /> Authentication Notice
                </div>
                <p className="text-brand-dark/85">{authError}</p>

                <div className="border-t border-brand-pink pt-2.5 mt-1 flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    {authMode === 'login' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthError(null);
                            setAuthMode('signup');
                            if (!name && email) {
                              const suggestedName = email.split('@')[0];
                              setName(suggestedName.charAt(0).toUpperCase() + suggestedName.slice(1));
                            }
                          }}
                          className="flex-1 bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold py-1.5 px-3 rounded-sm text-[11px] transition-colors cursor-pointer text-center"
                        >
                          Create New Account
                        </button>
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={sendingReset}
                          className="flex-1 bg-brand-ivory border border-brand-pink text-brand-maroon hover:bg-brand-blush font-semibold py-1.5 px-3 rounded-sm text-[11px] transition-colors cursor-pointer text-center"
                        >
                          {sendingReset ? 'Sending...' : 'Reset Password'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError(null);
                          setAuthMode('login');
                        }}
                        className="w-full bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold py-1.5 px-3 rounded-sm text-[11px] transition-colors cursor-pointer text-center"
                      >
                        Switch to Sign In
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      loginAsDemo();
                      setPage('home');
                    }}
                    className="w-full bg-brand-gold-light hover:bg-brand-gold-bright/30 border border-brand-gold/50 text-brand-maroon font-semibold py-2 px-3 rounded-sm transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Crown size={13} className="text-brand-gold" />
                    <span>Log In as Demo User</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4 text-xs">
            <AnimatePresence>
              {authMode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-col gap-1 overflow-hidden"
                >
                  <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">{t('yourName')}</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sarah & Alex"
                      className="w-full px-3.5 py-2.5 pl-9 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold"
                    />
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col gap-1">
              <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">{t('emailAddress')}</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patron@favwish.store"
                  className="w-full px-3.5 py-2.5 pl-9 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold font-mono"
                />
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">{t('password')}</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={sendingReset}
                    className="text-[10px] text-brand-wine hover:text-brand-maroon underline cursor-pointer font-medium"
                  >
                    {sendingReset ? 'Sending reset link...' : t('forgotPassword')}
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pl-9 pr-10 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold"
                />
                <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-maroon transition-colors cursor-pointer p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {resetSent && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-sm text-xs flex flex-col gap-1"
                >
                  <span className="font-semibold flex items-center gap-1">
                    <ShieldCheck size={14} className="text-emerald-700" /> Password Reset Email Sent
                  </span>
                  <span>
                    A reset link has been sent to <strong>{email}</strong>. Check your inbox to set a new password.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={authLoading}
              className="w-full bg-brand-maroon hover:bg-brand-wine disabled:opacity-60 text-brand-gold-light font-semibold py-3 rounded-sm border border-brand-gold/50 transition-colors mt-1 cursor-pointer text-center uppercase tracking-wider flex items-center justify-center gap-2"
            >
              {authLoading ? (
                <span>{authMode === 'login' ? `${t('signIn')}...` : `${t('createAccountBtn')}...`}</span>
              ) : (
                <span>{authMode === 'login' ? t('signIn') : t('createAccountBtn')}</span>
              )}
            </motion.button>
          </form>

          <div className="flex flex-col gap-3 border-t border-brand-pink/60 pt-4 mt-1">
            <div className="text-center text-[10px] text-brand-muted font-semibold uppercase tracking-[0.18em]">
              {t('orContinueInstantly')}
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={async () => {
                try {
                  setAuthError(null);
                  await loginWithGoogle();
                  setPage('home');
                } catch (err: unknown) {
                  const errObj = err as { code?: string; message?: string };
                  console.warn('Google auth response:', errObj.code || errObj.message);
                  if (errObj.code === 'auth/popup-closed-by-user' || errObj.code === 'auth/cancelled-popup-request') {
                    setAuthError('Google sign-in popup was closed or cancelled.');
                  } else if (errObj.code === 'auth/popup-blocked') {
                    setAuthError('Google sign-in popup was blocked. Please allow popups or use Demo User.');
                  } else if (errObj.code === 'auth/operation-not-allowed') {
                    setAuthError('Google Sign-In is pending activation in Firebase. Use Demo User below for instant access.');
                  } else if (errObj.code === 'auth/unauthorized-domain') {
                    setAuthError('This domain is not yet authorized for Google OAuth. Use Email/Password or Demo User below.');
                  } else if (errObj.code === 'auth/invalid-api-key' || errObj.message?.includes('API key not valid')) {
                    setAuthError('Firebase API Key is unconfigured. Click "Log In as Demo User" below.');
                  } else {
                    setAuthError('Google Sign-In notice: ' + (errObj.message || 'Please try again or use Demo User.'));
                  }
                }
              }}
              className="w-full flex items-center justify-center gap-2.5 bg-brand-cream border border-brand-pink text-brand-maroon hover:bg-brand-blush font-semibold py-2.5 rounded-sm transition-colors cursor-pointer text-xs"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.62-.62-1.05-1.37-1.42-2.17z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{t('continueWithGoogle')}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => {
                setAuthError(null);
                loginAsDemo();
                setPage('home');
              }}
              className="w-full flex items-center justify-center gap-2 bg-brand-gold-light/70 border border-brand-gold/50 hover:bg-brand-gold-light text-brand-maroon font-semibold py-2.5 rounded-sm transition-colors cursor-pointer text-xs"
            >
              <Crown size={14} className="text-brand-gold" />
              <span>{t('loginAsDemo')}</span>
            </motion.button>
          </div>

          <div className="text-center text-xs text-brand-muted border-t border-brand-pink/60 pt-4">
            {authMode === 'login' ? (
              <span>
                New to FavWish?{' '}
                <button
                  onClick={() => { setAuthMode('signup'); setAuthError(null); }}
                  className="text-brand-maroon font-semibold hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </span>
            ) : (
              <span>
                Already have a profile?{' '}
                <button
                  onClick={() => { setAuthMode('login'); setAuthError(null); }}
                  className="text-brand-maroon font-semibold hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </span>
            )}
          </div>
        </div>

        <div className="mt-6">
          {renderStoreAdminPanel()}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 font-sans" id="account-dashboard">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Navigation Panel */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-3 bg-brand-ivory p-6 rounded-sm border border-brand-pink h-fit self-start flex flex-col gap-4"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-brand-pink/60">
            <div className="w-10 h-10 rounded-sm bg-brand-maroon text-brand-gold-bright border border-brand-gold/50 flex items-center justify-center font-serif text-lg font-semibold">
              {(currentUser.name || 'P').charAt(0)}
            </div>
            <div className="min-w-0">
              <strong className="block text-brand-maroon text-sm leading-snug truncate">{currentUser.name}</strong>
              <span className="text-[10px] text-brand-muted block leading-none truncate mt-0.5">{currentUser.email}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs">
            {[
              { id: 'profile', label: t('myRegistryProfile'), Icon: UserCheck },
              { id: 'orders', label: `${t('orderHistory')} (${orders.length})`, Icon: Clock, domId: 'orders-tab' },
              { id: 'addresses', label: `${t('savedAddresses')} (${addresses.length})`, Icon: MapPin },
              { id: 'wishlist', label: `${t('wishlist')} (${wishlist.length})`, Icon: Gift, domId: 'wishlist-tab' }
            ].map(({ id, label, Icon, domId }) => {
              const active = activeSubTab === id;
              return (
                <button
                  key={id}
                  id={domId}
                  onClick={() => setActiveSubTab(id as typeof activeSubTab)}
                  className={`relative w-full text-left px-3 py-2.5 rounded-sm font-semibold cursor-pointer transition-colors flex items-center gap-2 ${
                    active
                      ? 'text-brand-gold-light'
                      : 'text-brand-maroon/80 hover:bg-brand-blush hover:text-brand-maroon'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="account-nav-pill"
                      transition={ROYAL_SPRING}
                      className="absolute inset-0 bg-brand-maroon rounded-sm"
                    />
                  )}
                  <Icon size={14} className="relative z-10" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              logout();
              setPage('home');
            }}
            className="w-full text-center border border-brand-rose/40 text-brand-rose hover:bg-brand-blush py-2 rounded-sm text-xs font-semibold cursor-pointer transition-colors mt-3"
          >
            {t('signOut')}
          </motion.button>
        </motion.div>

        {/* Right Workspace Panels */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            {/* PROFILE */}
            {activeSubTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: ROYAL_EASE }}
                className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-5"
                id="profile-section"
              >
                <div className="flex justify-between items-center border-b border-brand-pink/60 pb-3">
                  <h2 className="font-serif font-semibold text-xl text-brand-maroon flex items-center gap-2">
                    <Crown size={16} className="text-brand-gold" /> Patron Registry Profile
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setEditName(currentUser.name || '');
                      setEditPhone(currentUser.phone || '');
                      setEditingProfile(!editingProfile);
                    }}
                    className="text-xs font-semibold text-brand-wine hover:text-brand-maroon underline cursor-pointer"
                  >
                    {editingProfile ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>

                <AnimatePresence>
                  {profileSaved && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-emerald-50 text-emerald-900 text-xs font-semibold p-2.5 rounded-sm border border-emerald-200"
                    >
                      Profile updated successfully.
                    </motion.div>
                  )}
                </AnimatePresence>

                {editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="bg-brand-blush/50 p-4 rounded-sm border border-brand-pink flex flex-col gap-3 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px]">Registry Name</label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="px-3.5 py-2 border border-brand-pink rounded-sm focus:outline-none focus:border-brand-gold bg-brand-ivory"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px]">Phone Number</label>
                      <input
                        type="tel"
                        maxLength={30}
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="px-3.5 py-2 border border-brand-pink rounded-sm focus:outline-none focus:border-brand-gold bg-brand-ivory font-mono"
                      />
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="submit"
                      disabled={profileSaving}
                      className="bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold py-2 px-5 rounded-sm self-start transition-colors cursor-pointer mt-1"
                    >
                      {profileSaving ? 'Saving...' : 'Save Changes'}
                    </motion.button>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-brand-muted leading-normal">
                    <div className="flex flex-col gap-4">
                      <div>
                        <span className="text-[10px] font-semibold text-brand-gold uppercase tracking-wider">Registry Name</span>
                        <strong className="block text-brand-maroon text-sm font-semibold mt-0.5">{currentUser.name}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-brand-gold uppercase tracking-wider">Primary Email</span>
                        <strong className="block text-brand-maroon text-sm font-semibold mt-0.5">{currentUser.email || 'Phone verified profile'}</strong>
                      </div>
                      {currentUser.phone && (
                        <div>
                          <span className="text-[10px] font-semibold text-brand-gold uppercase tracking-wider">Phone Number</span>
                          <strong className="block text-brand-maroon text-sm font-semibold font-mono mt-0.5">{currentUser.phone}</strong>
                        </div>
                      )}
                      <div>
                        <span className="text-[10px] font-semibold text-brand-gold uppercase tracking-wider">Membership Status</span>
                        {currentUser.uid === 'demo-user-id' ? (
                          <strong className="block text-brand-maroon font-semibold mt-0.5 flex items-center gap-1">
                            <Crown size={14} className="text-brand-gold" /> Royal Registry Member (Demo Mode)
                          </strong>
                        ) : auth.currentUser?.emailVerified ? (
                          <strong className="block text-emerald-800 font-semibold mt-0.5 flex items-center gap-1">
                            <ShieldCheck size={14} className="text-emerald-700" /> Royal Registry Member (Verified)
                          </strong>
                        ) : (
                          <div className="mt-0.5 flex flex-wrap items-center gap-2">
                            <strong className="text-amber-800 font-semibold flex items-center gap-1">
                              <ShieldAlert size={14} className="text-amber-600" /> Email Verification Pending
                            </strong>
                            <button
                              type="button"
                              onClick={() => {
                                if (auth.currentUser) {
                                  sendEmailVerification(auth.currentUser).catch(() => {});
                                }
                              }}
                              className="text-[10px] underline font-semibold text-brand-wine hover:text-brand-maroon cursor-pointer"
                            >
                              Resend Link
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-brand-blush/60 p-5 rounded-sm border border-brand-pink flex flex-col gap-3">
                      <h4 className="font-serif font-semibold text-brand-maroon text-base">
                        Patron Privileges
                      </h4>
                      <ul className="list-disc pl-4 flex flex-col gap-2 text-brand-dark/85">
                        <li>Tarnish-resistant plating warranty on all jewelry gifts.</li>
                        <li>Complimentary precision calligraphy engraving.</li>
                        <li>Priority velvet presentation box wrapping on all dispatches.</li>
                      </ul>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  {renderStoreAdminPanel()}
                </div>
              </motion.div>
            )}

            {/* ORDERS */}
            {activeSubTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: ROYAL_EASE }}
                className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-5"
                id="orders-section"
              >
                <div className="border-b border-brand-pink/60 pb-3 flex justify-between items-center">
                  <h2 className="font-serif font-semibold text-xl text-brand-maroon">
                    Gift Order History
                  </h2>
                  {orders.length > 0 && (
                    <button
                      onClick={clearOrders}
                      className="text-[10px] bg-brand-blush text-brand-rose hover:bg-brand-pink/40 font-semibold px-3 py-1 rounded-sm border border-brand-pink cursor-pointer"
                    >
                      Clear History
                    </button>
                  )}
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-10 flex flex-col items-center justify-center gap-3">
                    <Clock size={34} className="text-brand-pink" />
                    <p className="text-xs text-brand-muted">You haven't placed any gift orders yet.</p>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPage('shop')}
                      className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold px-5 py-2 rounded-sm cursor-pointer"
                    >
                      Shop Bestsellers
                    </motion.button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {orders.map(ord => (
                      <div key={ord.id} className="border border-brand-pink rounded-sm overflow-hidden">
                        <div className="bg-brand-blush/60 p-3.5 text-xs flex flex-wrap items-center justify-between gap-3 border-b border-brand-pink/60">
                          <div className="flex items-center gap-5 flex-wrap">
                            <div>
                              <span className="text-[10px] text-brand-muted font-semibold uppercase block">Ordered on</span>
                              <span className="font-semibold text-brand-maroon">{ord.date}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-brand-muted font-semibold uppercase block">Total Price</span>
                              <span className="font-semibold text-brand-wine font-mono tabular-nums">₹{ord.total.toFixed(2)}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-brand-muted font-semibold uppercase block">Recipient</span>
                              <span className="font-semibold text-brand-maroon truncate max-w-xs block">{ord.address.name}</span>
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] text-brand-muted font-semibold uppercase block text-right">Order ID</span>
                            <span className="font-mono font-semibold text-brand-maroon">{ord.id}</span>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col gap-3 bg-brand-ivory text-xs text-brand-muted">
                          {ord.items.map((item, idx) => {
                            const safeThumb = sanitizeImageUrl(item.image) || '/favicon.ico';
                            return (
                              <div key={idx} className="flex gap-3 justify-between items-center pb-3 last:pb-0 last:border-0 border-b border-brand-pink/40">
                                <div className="flex gap-3 items-center">
                                  <img src={safeThumb} alt={item.name} className="w-12 h-12 object-contain bg-[#FAF7F0] p-0.5 rounded-sm border border-brand-pink" />
                                  <div className="max-w-md">
                                    <strong className="block text-brand-maroon font-serif text-sm leading-snug">{item.name}</strong>
                                    <span className="text-[10px] text-brand-muted block mt-0.5">Quantity: {item.quantity}</span>
                                    {item.personalizationText && (
                                      <span className="text-[10px] text-brand-wine block font-medium mt-0.5">Inscription: {item.personalizationText}</span>
                                    )}
                                  </div>
                                </div>
                                <span className="font-semibold font-mono text-brand-maroon shrink-0 tabular-nums">
                                  ₹{(item.price * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="bg-brand-cream p-3 border-t border-brand-pink/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-1.5 text-brand-muted font-mono">
                            <span>Tracker:</span>
                            <strong className="text-brand-maroon">{ord.trackingNumber}</strong>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-brand-muted uppercase font-semibold">Status</span>
                            <span className="bg-brand-maroon text-brand-gold-light text-[9px] font-semibold px-2.5 py-0.5 rounded-sm uppercase tracking-wider">
                              {ord.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* SAVED ADDRESSES */}
            {activeSubTab === 'addresses' && (
              <motion.div
                key="addresses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: ROYAL_EASE }}
                className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-5"
                id="addresses-section"
              >
                <div className="flex items-center justify-between border-b border-brand-pink/60 pb-3">
                  <h2 className="font-serif font-semibold text-xl text-brand-maroon">
                    Saved Address Profiles
                  </h2>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setAddressFormOpen(!addressFormOpen)}
                    className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold py-1.5 px-4 rounded-sm cursor-pointer transition-colors"
                  >
                    {addressFormOpen ? 'Cancel' : '+ Add Address'}
                  </motion.button>
                </div>

                <AnimatePresence>
                  {addressFormOpen && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: ROYAL_EASE }}
                      onSubmit={handleCreateAddress}
                      className="bg-brand-blush/50 p-5 rounded-sm border border-brand-pink flex flex-col gap-3 text-xs overflow-hidden"
                    >
                      <h3 className="font-serif font-semibold text-brand-maroon text-sm">New Address Profile</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-brand-muted font-semibold uppercase text-[9px]">Full Name</label>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Juliet Capulet"
                            className="px-3.5 py-2 border border-brand-pink bg-brand-ivory rounded-sm focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-brand-muted font-semibold uppercase text-[9px]">Phone Number</label>
                          <input
                            type="tel"
                            required
                            maxLength={30}
                            value={addressPhone}
                            onChange={(e) => setAddressPhone(e.target.value)}
                            placeholder="+1 (555) 786-1212"
                            className="px-3.5 py-2 border border-brand-pink bg-brand-ivory rounded-sm focus:outline-none focus:border-brand-gold font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-brand-muted font-semibold uppercase text-[9px]">Street Address</label>
                        <input
                          type="text"
                          required
                          maxLength={200}
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder="88 Rose Garden Terrace"
                          className="px-3.5 py-2 border border-brand-pink bg-brand-ivory rounded-sm focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-brand-muted font-semibold uppercase text-[9px]">City</label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="New York"
                            className="px-3.5 py-2 border border-brand-pink bg-brand-ivory rounded-sm focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-brand-muted font-semibold uppercase text-[9px]">State</label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            placeholder="NY"
                            className="px-3.5 py-2 border border-brand-pink bg-brand-ivory rounded-sm focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-brand-muted font-semibold uppercase text-[9px]">Zip Code</label>
                          <input
                            type="text"
                            required
                            maxLength={20}
                            value={zipCode}
                            onChange={(e) => setZipCode(e.target.value)}
                            placeholder="10014"
                            className="px-3.5 py-2 border border-brand-pink bg-brand-ivory rounded-sm focus:outline-none focus:border-brand-gold font-mono"
                          />
                        </div>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="submit"
                        className="bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold py-2 px-5 rounded-sm transition-colors cursor-pointer self-start"
                      >
                        Save Address Profile
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map(addr => (
                    <div
                      key={addr.id}
                      className="border border-brand-pink bg-brand-cream/40 p-4 rounded-sm relative flex flex-col justify-between"
                    >
                      <div className="text-xs text-brand-muted leading-normal flex flex-col gap-0.5">
                        <span className="font-semibold text-brand-maroon text-sm flex items-center gap-1.5 mb-1">
                          {addr.name}
                          {addr.isDefault && (
                            <span className="bg-brand-gold-light text-brand-maroon text-[8px] px-1.5 py-0.5 rounded-sm border border-brand-gold/40 uppercase font-semibold tracking-wider">
                              Default
                            </span>
                          )}
                        </span>
                        <span>{addr.street}</span>
                        <span>{addr.city}, {addr.state} {addr.zipCode}</span>
                        <span className="font-mono text-[11px]">Phone: {addr.phone}</span>
                      </div>

                      <div className="border-t border-brand-pink/50 pt-3 mt-3 flex justify-end">
                        <button
                          onClick={() => deleteAddress(addr.id)}
                          className="text-[11px] text-brand-rose hover:text-brand-maroon font-semibold flex items-center gap-1 cursor-pointer"
                          title="Delete address profile"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* WISHLIST */}
            {activeSubTab === 'wishlist' && (
              <motion.div
                key="wishlist"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: ROYAL_EASE }}
                className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-5"
                id="wishlist-section"
              >
                <h2 className="font-serif font-semibold text-xl text-brand-maroon border-b border-brand-pink/60 pb-3">
                  Saved Gifting Wishlist
                </h2>

                <AnimatePresence>
                  {wishlistNotice && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3.5 py-2.5 rounded-sm text-xs font-medium"
                    >
                      {wishlistNotice}
                    </motion.div>
                  )}
                </AnimatePresence>

                {wishlist.length === 0 ? (
                  <div className="text-center py-10 flex flex-col items-center justify-center gap-3">
                    <Gift size={34} className="text-brand-pink" />
                    <p className="text-xs text-brand-muted">Your wishlist is currently empty.</p>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPage('shop')}
                      className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold px-5 py-2 rounded-sm cursor-pointer"
                    >
                      Discover Keepsakes
                    </motion.button>
                  </div>
                ) : (
                  <motion.div
                    variants={staggerGridVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {wishlist.map(product => {
                      const safeImg = sanitizeImageUrl(product.image) || '/favicon.ico';
                      return (
                        <motion.div
                          layout
                          key={product.id}
                          whileHover={{ y: -3 }}
                          transition={{ duration: 0.22, ease: ROYAL_EASE }}
                          className="border border-brand-pink hover:border-brand-gold rounded-sm overflow-hidden p-3 bg-brand-cream/40 flex flex-col justify-between transition-colors"
                        >
                          <div className="relative aspect-square rounded-sm overflow-hidden bg-[#FAF7F0] border border-brand-pink/50">
                            <img
                              src={safeImg}
                              alt={product.name}
                              className="w-full h-full object-contain p-2 cursor-pointer"
                              onClick={() => viewProduct(product.id)}
                            />
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => toggleWishlist(product)}
                              className="absolute top-2 right-2 p-1.5 rounded-sm bg-brand-ivory/90 hover:bg-brand-ivory text-brand-rose border border-brand-pink transition-colors cursor-pointer"
                              title="Remove from wishlist"
                            >
                              <Trash2 size={13} />
                            </motion.button>
                          </div>

                          <div className="mt-3 text-xs flex-1 flex flex-col justify-between gap-2">
                            <div>
                              <span className="text-[10px] text-brand-gold uppercase tracking-wider font-semibold block">{tCategory(product.category)}</span>
                              <strong
                                onClick={() => viewProduct(product.id)}
                                className="font-serif block text-brand-maroon hover:text-brand-rose mt-0.5 font-semibold cursor-pointer leading-snug line-clamp-2 h-9 text-sm"
                              >
                                {product.name}
                              </strong>
                            </div>

                            <div className="flex flex-col gap-2">
                              <span className="font-mono text-brand-wine font-semibold text-sm block tabular-nums">
                                ₹{product.price.toFixed(2)}
                              </span>
                              <motion.button
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleWishlistAddToCart(product)}
                                className="w-full bg-brand-blush hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream font-semibold py-2 rounded-sm border border-brand-pink hover:border-brand-maroon transition-colors cursor-pointer text-center"
                              >
                                {t('addToCart')}
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
