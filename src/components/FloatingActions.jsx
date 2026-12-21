import React, { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';

export const FloatingActions = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="mn-floating-actions" aria-label="Quick support and navigation">
      <a
        href="https://wa.me/919360013709?text=Hello%20Mother%20Nature%20Sanctuary"
        target="_blank"
        rel="noreferrer"
        className="mn-floating-btn mn-floating-whatsapp"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <MessageCircle size={20} />
        <span className="mn-floating-label">WhatsApp</span>
      </a>

      {showTop && (
        <button
          type="button"
          className="mn-floating-btn mn-floating-top"
          aria-label="Scroll to top"
          title="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
};
