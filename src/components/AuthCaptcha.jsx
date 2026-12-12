import React, { useEffect, useRef, useState } from 'react';

export const captchaSiteKey = import.meta.env.VITE_HCAPTCHA_SITE_KEY?.trim();
let sdk;

function loadCaptcha() {
  if (window.hcaptcha) return Promise.resolve(window.hcaptcha);
  sdk ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const ready = 'onMotherNatureCaptchaReady';
    const cleanup = () => { delete window[ready]; };
    window[ready] = () => { cleanup(); resolve(window.hcaptcha); };
    script.src = `https://js.hcaptcha.com/1/api.js?render=explicit&onload=${ready}`;
    script.async = true;
    script.onerror = () => {
      cleanup();
      script.remove();
      sdk = undefined;
      reject(new Error('Could not load security verification. Reload the page to try again.'));
    };
    document.head.append(script);
  });
  return sdk;
}

export function AuthCaptcha({ onToken, attempt }) {
  const container = useRef(null);
  const widget = useRef(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!captchaSiteKey) return;
    let active = true;
    loadCaptcha().then(api => {
      if (!active) return;
      widget.current = api.render(container.current, {
        sitekey: captchaSiteKey,
        size: 'compact',
        callback: token => { setError(''); onToken(token); },
        'expired-callback': () => onToken(''),
        'error-callback': () => { onToken(''); setError('Security verification failed. Try again.'); }
      });
    }).catch(err => { if (active) setError(err.message); });
    return () => {
      active = false;
      if (widget.current !== null) window.hcaptcha.remove(widget.current);
      widget.current = null;
    };
  }, [onToken]);
  useEffect(() => {
    if (attempt > 0 && widget.current !== null) window.hcaptcha.reset(widget.current);
  }, [attempt]);
  if (!captchaSiteKey) return null;
  return <div className="auth-captcha"><div ref={container} />{error && <p role="alert">{error}</p>}</div>;
}
