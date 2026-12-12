import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL, supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

const createEmailConfirmationClient = () => createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storageKey: 'mn-email-confirmation',
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

export const AuthLinkPage = () => {
  const [params] = useSearchParams();
  const type = params.get('type');
  const tokenHash = params.get('token_hash');
  return <AuthLinkAction key={`${type}:${tokenHash}`} type={type} tokenHash={tokenHash} />;
};

const AuthLinkAction = ({ type, tokenHash }) => {
  const { setRecovering } = useAuth();
  const navigate = useNavigate();
  const valid = tokenHash && ['email', 'recovery'].includes(type);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const recovery = type === 'recovery';
  const complete = async () => {
    setBusy(true);
    setError('');
    try {
      const client = recovery ? supabase : createEmailConfirmationClient();
      const { error: verifyError } = await client.auth.verifyOtp({ token_hash: tokenHash, type });
      if (verifyError) throw verifyError;
      if (recovery) {
        setRecovering(true);
        navigate('/reset-password', { replace: true });
      } else {
        setConfirmed(true);
      }
    } catch (err) {
      setError(err.code === 'otp_expired' || err.status === 403
        ? 'This link has expired or was already used. Request a new one if you still need access.'
        : 'Unable to verify this link. Try again or request a new link.');
    } finally {
      setBusy(false);
    }
  };
  return <div className="auth-form-panel"><div className="auth-card">
    <h1>{recovery ? 'Reset your password' : 'Confirm your email address'}</h1>
    {(error || !valid) && <p className="auth-message auth-error" role="alert">{error || 'This link is incomplete. Request a new one.'}</p>}
    {confirmed
      ? <><p className="auth-message auth-notice" role="status">Your email address is verified.</p><Link to="/login" replace>Continue to sign in</Link></>
      : <>{valid && <button className="auth-submit" type="button" disabled={busy} onClick={complete}>{busy ? 'Checking link…' : recovery ? 'Continue to password reset' : 'Confirm email address'}</button>}
        <p className="auth-footnote"><Link to="/forgot-password" replace>Request a new link</Link></p>
        <p className="auth-footnote"><Link to="/login" replace>Back to sign in</Link></p></>}
  </div></div>;
};
