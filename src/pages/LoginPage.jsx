import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Leaf, ShieldCheck, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { normalizeEmail, validateCustomerName, validateNewPassword } from '../lib/accountInput';
import { normalizeMobile } from '../lib/mobile';
import { AuthCaptcha, captchaSiteKey } from '../components/AuthCaptcha';
import './LoginPage.css';
const registrationKey = 'mn_registration_status';
const loginAttemptsKey = 'mn_login_attempts';
const loginLockUntilKey = 'mn_login_lock_until';
const maxFailedAttempts = 5;
const cooldownMs = 30_000;
export const LoginPage = () => {
  const { authUser, isAdmin, authLoading, authError, sessionExpired, recovering, signIn, customerSignUp, signOut } = useAuth();
  const location = useLocation();
  const registering = location.pathname === '/register';
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(() => {
    try {
      const status = sessionStorage.getItem(registrationKey);
      if (status === 'awaiting-confirmation') return 'Check your email to confirm your account, then sign in. You can request a new link below.';
      if (status === 'submitting') return 'Check your inbox if you just submitted registration. You can sign in or request a new confirmation link.';
    } catch { /* Session storage may be unavailable. */ }
    return '';
  });
  const [fields, setFields] = useState({});
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const [lockUntil, setLockUntil] = useState(() => {
    try {
      const until = Number(sessionStorage.getItem(loginLockUntilKey) || 0);
      return until > Date.now() ? until : 0;
    } catch {
      return 0;
    }
  });
  const [now, setNow] = useState(() => Date.now());
  const lockSeconds = !registering && lockUntil > now ? Math.ceil((lockUntil - now) / 1000) : 0;
  const submitButton = useRef(null);
  useEffect(() => {
    if (!lockUntil) return undefined;
    if (lockUntil <= Date.now()) {
      setLockUntil(0);
      try {
        sessionStorage.removeItem(loginLockUntilKey);
        sessionStorage.removeItem(loginAttemptsKey);
      } catch { /* Session storage may be unavailable. */ }
      return undefined;
    }
    setNow(Date.now());
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lockUntil) {
        setLockUntil(0);
        try {
          sessionStorage.removeItem(loginLockUntilKey);
          sessionStorage.removeItem(loginAttemptsKey);
        } catch { /* Session storage may be unavailable. */ }
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [lockUntil]);
  const change = ({ target: { name, value } }) => {
    setForm(prev => ({ ...prev, [name]: name === 'phone' ? value.replace(/[^0-9+ ()-]/g, '') : value }));
    setFields(prev => ({ ...prev, [name]: name === 'phone' && /[^0-9+ ()-]/.test(value) ? 'Enter a valid mobile number.' : '' }));
  };
  const fieldProps = name => ({ 'aria-invalid': Boolean(fields[name]), 'aria-describedby': fields[name] ? `auth-${name}-error` : undefined });
  const fieldError = name => fields[name] && <p id={`auth-${name}-error`} className="auth-field-error">{fields[name]}</p>;
  const from = location.state?.from;
  const validFrom = from && (['/', '/shop', '/account', '/checkout'].includes(from.pathname) || from.pathname?.startsWith('/product/') || from.pathname?.startsWith('/policy/'));
  const destination = validFrom ? `${from.pathname}${from.search || ''}${from.hash || ''}` : '/';
  if (authLoading) return <div className="auth-loading" role="status"><Loader2 className="auth-spinner" /> Checking your account...</div>;
  if (recovering) return <Navigate to="/reset-password" replace />;
  if (authUser && !authError) return <Navigate to={isAdmin ? '/admin' : destination} replace />;
  const submit = async e => {
    e.preventDefault();
    if (busy) return;
    if (!registering && lockUntil > Date.now()) {
      const waitSeconds = Math.ceil((lockUntil - Date.now()) / 1000);
      setError(`Too many failed sign-in attempts. Please wait ${waitSeconds}s before trying again.`);
      return;
    }
    setError(''); setNotice('');
    const errors = {};
    const validate = (key, check) => {
      try { check(); } catch (err) { errors[key] = err.message; }
    };
    validate('email', () => normalizeEmail(form.email));
    if (registering) {
      validate('name', () => validateCustomerName(form.name));
      validate('phone', () => normalizeMobile(form.phone));
      validate('password', () => validateNewPassword(form.password));
      if (!form.confirm.trim()) errors.confirm = 'Re-enter your password.';
      else if (form.password !== form.confirm) errors.confirm = 'Your passwords do not match.';
    } else if (!form.password.trim()) errors.password = 'Enter your password.';
    setFields(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      setError(errors[first]);
      document.getElementById(`auth-${first}`)?.focus();
      return;
    }
    if (captchaSiteKey && !captchaToken) { setError('Complete the security check before continuing.'); return; }
    setBusy(true);
    try {
      if (registering) {
        try { sessionStorage.setItem(registrationKey, 'submitting'); } catch { /* Keep the form usable. */ }
        const data = await customerSignUp(form.email, form.password, form.name, form.phone, captchaToken);
        try {
          if (data.session) sessionStorage.removeItem(registrationKey);
          else sessionStorage.setItem(registrationKey, 'awaiting-confirmation');
        } catch { /* Keep the confirmation visible in this page. */ }
        if (!data.session) {
          setNotice('Check your email to confirm your account, then sign in. You can request a new link below.');
          setForm(prev => ({ ...prev, password: '', confirm: '' }));
        }
      } else {
        await signIn(form.email, form.password, captchaToken);
        try {
          sessionStorage.removeItem(registrationKey);
          sessionStorage.removeItem(loginAttemptsKey);
          sessionStorage.removeItem(loginLockUntilKey);
        } catch { /* The account is already signed in. */ }
      }
    } catch (err) {
      if (registering) {
        try { sessionStorage.removeItem(registrationKey); } catch { /* Show the signup error below. */ }
        setError(err.message || 'Unable to sign in. Please try again.');
      } else {
        let lockedSeconds = 0;
        try {
          const nextAttempts = Number(sessionStorage.getItem(loginAttemptsKey) || 0) + 1;
          if (nextAttempts >= maxFailedAttempts) {
            const until = Date.now() + cooldownMs;
            sessionStorage.setItem(loginLockUntilKey, String(until));
            sessionStorage.removeItem(loginAttemptsKey);
            setLockUntil(until);
            setNow(Date.now());
            lockedSeconds = Math.ceil(cooldownMs / 1000);
          } else {
            sessionStorage.setItem(loginAttemptsKey, String(nextAttempts));
          }
        } catch { /* Session storage may be unavailable. */ }
        setError(lockedSeconds
          ? `Too many failed sign-in attempts. Please wait ${lockedSeconds}s before trying again.`
          : (err.message || 'Unable to sign in. Please try again.'));
      }
    }
    finally {
      setBusy(false);
      setCaptchaToken('');
      setCaptchaAttempt(value => value + 1);
      requestAnimationFrame(() => submitButton.current?.focus({ preventScroll: false }));
    }
  };
  const reset = () => { setError(''); setNotice(''); setFields({}); setShowPassword(false); setShowConfirmation(false); setForm(prev => ({ ...prev, password: '', confirm: '' })); };
  return <div className="auth-page">
    <aside className="auth-story">
      <div className="auth-brand"><Leaf size={32} /><span>Mother Nature<small>THE FIRST STEP IN HEALTH</small></span></div>
      <div className="auth-story-copy"><span className="auth-eyebrow">ROOTED IN TRADITION</span>
        <h1>A little closer<br />to nature.</h1>
        <p>Native grains, pure ingredients, and everyday nourishment. Welcome to the Mother Nature family.</p>
        <div className="auth-story-rule" /><span>From our roots in Kanchipuram, to your home.</span>
      </div>
      <div className="auth-story-footer"><Leaf size={18} /> Thoughtfully sourced. Naturally yours.</div>
    </aside>
    <section className="auth-form-panel">
      <div className="auth-card">
        <div className="auth-mobile-brand"><Leaf /> Mother Nature</div>
        <span className="auth-eyebrow">YOUR MOTHER NATURE ACCOUNT</span>
        <h2>{registering ? 'Join our family.' : 'Welcome back.'}</h2>
        <p className="auth-intro">{registering ? 'Create your customer account to start shopping.' : 'Sign in to continue to your account.'}</p>
        <nav className="auth-tabs" aria-label="Account access">
          <Link to="/login" state={location.state} onClick={reset} aria-current={!registering ? 'page' : undefined}>Sign in</Link>
          <Link to="/register" state={location.state} onClick={reset} aria-current={registering ? 'page' : undefined}>Customer registration</Link>
        </nav>
        {authError && <div className="auth-message auth-error" role="alert">{authError}</div>}
        {sessionExpired && !registering && <p className="auth-message auth-notice" role="status">Your session expired after inactivity. Sign in again to continue.</p>}
        {!registering && !sessionExpired && !authError && from?.pathname && <p className="auth-message auth-notice" role="status">Authentication required. Sign in to continue.</p>}
        {authUser && authError ? <div className="auth-retry">
          <button onClick={() => window.location.reload()}>Try again</button>
          <button onClick={() => signOut().catch(err => setError(err.message))}>Sign out</button>
        </div> : <form onSubmit={submit} noValidate>
          <fieldset disabled={busy || lockSeconds > 0}>
            {registering && <>
              <label htmlFor="auth-name">Full name</label>
              <input id="auth-name" name="name" autoComplete="name" required value={form.name} onChange={change} placeholder="Your full name" {...fieldProps('name')} />
              {fieldError('name')}
              <label htmlFor="auth-phone">Mobile number</label>
              <input id="auth-phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" maxLength={20} value={form.phone} onChange={change} placeholder="10-digit Indian mobile number" {...fieldProps('phone')} />
              {fieldError('phone')}
            </>}
            <label htmlFor="auth-email">Email address</label>
            <input id="auth-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={change} placeholder="you@example.com" {...fieldProps('email')} />
            {fieldError('email')}
            <label htmlFor="auth-password">Password</label>
            <div className="auth-password">
              <input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 8 : undefined} required value={form.password} onChange={change} placeholder={registering ? 'At least 8 characters' : 'Enter your password'} {...fieldProps('password')} />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
            </div>
            {fieldError('password')}
            {registering && <><label htmlFor="auth-confirm">Confirm password</label>
              <div className="auth-password">
                <input id="auth-confirm" name="confirm" type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" required value={form.confirm} onChange={change} placeholder="Re-enter your password" {...fieldProps('confirm')} />
                <button type="button" aria-label={showConfirmation ? 'Hide confirmation password' : 'Show confirmation password'} aria-pressed={showConfirmation} onClick={() => setShowConfirmation(v => !v)}>{showConfirmation ? <EyeOff size={19} /> : <Eye size={19} />}</button>
              </div>{fieldError('confirm')}</>}
            <AuthCaptcha onToken={setCaptchaToken} attempt={captchaAttempt} />
            <button ref={submitButton} className="auth-submit" type="submit">{busy ? <><Loader2 className="auth-spinner" size={19} /> Please wait...</> : lockSeconds > 0 ? <>Try again in {lockSeconds}s</> : <>{registering ? 'Create customer account' : 'Sign in'}<ArrowRight size={19} /></>}</button>
          </fieldset>
          {lockSeconds > 0 ? <p className="auth-message auth-error" role="alert">Too many failed sign-in attempts. Please wait {lockSeconds}s before trying again.</p> : (error && <p className="auth-message auth-error" role="alert">{error}</p>)}
          {registering && notice && <p className="auth-message auth-notice" role="status">{notice}</p>}
        </form>}
        <p className="auth-footnote">{registering ? 'Already a customer? ' : 'New to Mother Nature? '}<Link to={registering ? '/login' : '/register'} state={location.state} onClick={reset}>{registering ? 'Sign in' : 'Create an account'}</Link></p>
        <p className="auth-footnote"><Link to="/forgot-password">Forgot password or need a new confirmation email?</Link></p>
        <p className="auth-access-note"><ShieldCheck size={18} />{registering ? 'Registration is for customers only.' : 'One secure login for customers and the store admin. Your account opens the right space automatically.'}</p>
      </div>
      <footer className="auth-form-footer">Mother Nature - Native foods. Timeless goodness.</footer>
    </section>
  </div>;
};
