import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, AUTH_REDIRECT_URL } from '../supabase';
import { normalizeMobile } from '../lib/mobile';
import { normalizeEmail, validateCustomerName, validateNewPassword } from '../lib/accountInput';
const AuthContext = createContext(null);
const idleLimit = (minutes, fallback) => {
  const value = Number(minutes);
  return Number.isFinite(value) && value > 0 ? value * 60_000 : fallback * 60_000;
};
const customerIdleLimit = idleLimit(import.meta.env.VITE_CUSTOMER_IDLE_MINUTES, 30);
const adminIdleLimit = idleLimit(import.meta.env.VITE_ADMIN_IDLE_MINUTES, 15);
export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const [verifiedToken, setVerifiedToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [recovering, setRecovering] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  useEffect(() => {
    let active = true;
    let receivedEvent = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      receivedEvent = true;
      if (active) {
        setSession(next); setInitialized(true);
        if (_event === 'PASSWORD_RECOVERY') {
          setRecovering(true);
          window.location.hash = '/reset-password';
        } else if (_event === 'SIGNED_OUT') {
          setRecovering(false);
        }
      }
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || receivedEvent) return;
      setSession(data.session);
      if (error) setAuthError('Unable to restore your session. Please sign in again.');
      setInitialized(true);
    }).catch(() => {
      if (active && !receivedEvent) { setAuthError('Unable to connect. Please try again.'); setInitialized(true); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    let active = true;
    setIsAdmin(false); setAuthError('');
    if (!session) { setVerifiedToken(null); return; }
    supabase.rpc('is_store_admin').then(({ data, error }) => {
      if (!active) return;
      setIsAdmin(!error && data === true);
      setAuthError(error ? 'Account access could not be verified. Please try again or contact the store owner.' : '');
      setVerifiedToken(session.access_token);
    }).catch(() => {
      if (active) {
        setIsAdmin(false);
        setAuthError('Unable to verify account access. Please try again.');
        setVerifiedToken(session.access_token);
      }
    });
    return () => { active = false; };
  }, [session]);
  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId || sessionExpired || recovering) return;
    const limit = isAdmin ? adminIdleLimit : customerIdleLimit;
    const key = `mn_last_activity_${userId}`;
    let lastActivity = Date.now();
    const read = () => {
      try { return Number(localStorage.getItem(key)) || lastActivity; } catch { return lastActivity; }
    };
    const write = time => {
      lastActivity = time;
      try { localStorage.setItem(key, String(time)); } catch { /* Keep timing in memory. */ }
    };
    const expire = () => {
      setSessionExpired(true);
      supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    };
    let timer;
    const check = () => {
      clearTimeout(timer);
      const remaining = limit - (Date.now() - read());
      if (remaining <= 0) expire();
      else timer = setTimeout(check, remaining);
    };
    const onActivity = () => {
      const now = Date.now();
      const previous = read();
      if (now - previous >= limit) check();
      else if (now - previous >= Math.min(10_000, limit / 4)) write(now);
    };
    const onOtherTab = event => { if (event.key === key) check(); };
    write(read());
    check();
    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach(event => window.addEventListener(event, onActivity, { passive: true }));
    window.addEventListener('focus', check);
    window.addEventListener('storage', onOtherTab);
    return () => {
      clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, onActivity));
      window.removeEventListener('focus', check);
      window.removeEventListener('storage', onOtherTab);
    };
  }, [userId, isAdmin, sessionExpired, recovering]);
  const signIn = async (email, password, captchaToken) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password,
      options: { captchaToken } });
    if (error) {
      if (error.status === 429) throw new Error('Too many sign-in attempts. Wait before trying again.');
      if (error.code === 'email_not_confirmed') throw new Error('Confirm your email before signing in. You can request a new link below.');
      throw error;
    }
    try { localStorage.setItem(`mn_last_activity_${data.user.id}`, String(Date.now())); } catch { /* Storage may be unavailable. */ }
    setSessionExpired(false);
    return data;
  };
  const customerSignUp = async (email, password, name, phone, captchaToken) => {
    const mobile = normalizeMobile(phone);
    const fullName = validateCustomerName(name);
    validateNewPassword(password);
    const { data, error } = await supabase.auth.signUp({ email: normalizeEmail(email), password,
      options: { emailRedirectTo: AUTH_REDIRECT_URL, captchaToken,
        data: { full_name: fullName, phone: mobile } } });
    if (error) {
      if (error.code === 'unexpected_database_failure') {
        throw new Error('Unable to create your account. Your mobile number may already be registered. Try signing in or contact the store owner.');
      }
      if (error.code === 'user_already_exists' || error.code === 'email_exists') {
        throw new Error('This email is already registered. Sign in or use account help.');
      }
      if (error.status === 429) throw new Error('Too many email requests. Only 2 emails are allowed per hour — wait before trying again.');
      throw error;
    }
    if (!data.session && data.user?.identities?.length === 0) {
      throw new Error('This email is already registered. Sign in or use account help.');
    }
    return data;
  };
  const sendPasswordReset = async (email, captchaToken) => {
    const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
      redirectTo: AUTH_REDIRECT_URL, captchaToken
    });
    if (error) throw error;
  };
  const resendConfirmation = async (email, captchaToken) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email: normalizeEmail(email),
      options: { emailRedirectTo: AUTH_REDIRECT_URL, captchaToken } });
    if (error) throw error;
  };
  const updatePassword = async (password) => {
    validateNewPassword(password);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  };
  const signOut = async (scope = 'local') => {
    const { error } = await supabase.auth.signOut({ scope });
    if (error) throw error;
    setSession(null); setIsAdmin(false); setAuthError('');
  };
  const authLoading = !initialized || Boolean(session && verifiedToken !== session.access_token);
  return <AuthContext.Provider value={{ session: sessionExpired ? null : session, authUser: sessionExpired ? null : session?.user ?? null,
    isAdmin: !sessionExpired && isAdmin, authLoading, authError, sessionExpired, recovering, setRecovering,
    signIn, customerSignUp, sendPasswordReset, resendConfirmation, updatePassword, signOut }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
