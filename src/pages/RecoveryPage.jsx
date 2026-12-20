import React, { useState } from 'react';
import { isAuthSessionMissingError } from '@supabase/supabase-js';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthCaptcha, captchaSiteKey } from '../components/AuthCaptcha';
import './LoginPage.css';
export const RecoveryPage = () => {
  const { authUser, authLoading, recovering, sendPasswordReset, resendConfirmation, updatePassword, signOut } = useAuth();
  const reset = useLocation().pathname === '/reset-password';
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [action, setAction] = useState('reset');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  if (authLoading) return <div className="auth-loading" role="status">Checking your account...</div>;
  if (reset && (sessionEnded || !authUser || !recovering) && !finished) return <div className="auth-form-panel"><div className="auth-card">
    <h1>Password reset link required</h1>
    <p role="alert">{sessionEnded ? 'Your password reset session ended. Request a new link to try again.' : 'Open a fresh password reset link from your email.'}</p>
    <Link to="/forgot-password">Request a new link</Link>
  </div></div>;
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (reset) {
        if (password !== confirm) throw new Error('Your passwords do not match.');
        await updatePassword(password);
        setFinished(true);
        try {
          await signOut('global');
          setMessage('Password updated. Please sign in again.');
        } catch {
          setMessage('Password updated. We could not confirm sign-out on all devices.');
        }
      } else {
        if (captchaSiteKey && !captchaToken) throw new Error('Complete the security check before continuing.');
        await (action === 'reset' ? sendPasswordReset(email, captchaToken) : resendConfirmation(email, captchaToken));
        setMessage('If your email is eligible, a link has been sent. Check your inbox and spam folder.');
      }
    } catch (err) {
      if (reset && (isAuthSessionMissingError(err) || err.code === 'session_not_found' || err.code === 'session_expired' || /session(?: |_)?(?:not(?: |_)?found|missing|expired)/i.test(err.message || ''))) {
        setSessionEnded(true);
      } else {
        setError(err.status === 429 ? 'Too many email requests. Only 2 emails are allowed per hour — wait before trying again.' : err.message);
      }
    }
    finally {
      setBusy(false);
      if (captchaToken) { setCaptchaToken(''); setCaptchaAttempt(value => value + 1); }
    }
  };
  const cancelReset = async () => {
    setBusy(true);
    try { await signOut(); navigate('/login', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <div className="auth-form-panel" style={{ minHeight: '100dvh' }}><div className="auth-card">
    <h1>{reset ? 'Set your password' : 'Account help'}</h1>
    <p>{reset ? 'Use at least 8 characters.' : 'Reset your password or resend your confirmation email. Only 2 email requests are allowed per hour.'}</p>
    {error && <p className="auth-message auth-error" role="alert">{error}</p>}
    {message && <p className="auth-message auth-notice" role="status">{message}</p>}
    {!message && <form onSubmit={submit}><fieldset disabled={busy}>
      {reset ? <><label htmlFor="new-password">New password</label><input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} />
        <label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /></> : <>
        <label htmlFor="help-email">Email address</label><input id="help-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
        <label htmlFor="help-action">I need to</label><select id="help-action" value={action} onChange={e => setAction(e.target.value)}><option value="reset">Reset my password</option><option value="confirm">Confirm my email</option></select></>}
      {!reset && <AuthCaptcha onToken={setCaptchaToken} attempt={captchaAttempt} />}
      <button className="auth-submit" disabled={busy}>{busy ? 'Please wait...' : reset ? 'Update password' : 'Send email'}</button>
    </fieldset></form>}
    {(!reset || finished) && <p className="auth-footnote"><Link to="/login">Back to sign in</Link></p>}
    {reset && !finished && <p className="auth-footnote"><button type="button" onClick={cancelReset} disabled={busy}>Cancel password reset</button></p>}
  </div></div>;
};
