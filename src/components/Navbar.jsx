import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  MapPin,
  Menu,
  X,
  Crown,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { matchesProduct } from '../lib/productSearch';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    totalCartCount,
    cartSubtotal,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    deliveryPincode,
    pincodeDistrict,
    setIsPincodeModalOpen,
    setIsAuthModalOpen,
    products,
    searchQuery,
    setSearchQuery
  } = useShop();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const announcements = [
    'Rooted in Nature • Inspired by Ayurveda',
    'Free Royal Delivery above ₹999 • Code NATURE10 for 10% OFF',
    'Pure Heirloom Grains & Wood-Pressed Tailams'
  ];
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIndex(prev => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const { isAdmin } = useAuth();

  const submittedQuery = new URLSearchParams(location.search).get('search') || '';
  useEffect(() => { setSearchQuery(submittedQuery); }, [location.key, submittedQuery, setSearchQuery]);
  const searchResults = searchQuery.trim().length >= 2
    ? products.filter(product => matchesProduct(product, searchQuery)).slice(0, 5) : [];

  const handleSelectProduct = (id) => {
    setSearchQuery("");
    setIsSearchFocused(false);
    navigate(`/product/${id}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setIsSearchFocused(false);
    setIsMobileMenuOpen(false);
    const term = searchQuery.trim();
    setSearchQuery(term);
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop');
  };
  const clearSearch = () => {
    setSearchQuery('');
    if (submittedQuery) navigate('/shop');
  };

  return (
    <>
      {/* 1. Announcement Bar — Slim Burgundy with Rotating Messages */}
      <div className="mn-announcement-bar">
        <div className="mn-announcement-content">
          <div className="mn-announcement-rotator" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.span
                key={announcementIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="mn-announcement-gold"
              >
                {announcements[announcementIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
          <span style={{ opacity: 0.5 }}>|</span>
          <button
            onClick={() => setIsPincodeModalOpen(true)}
            className="mn-announcement-btn"
          >
            <MapPin size={12} color="#c5a15b" />
            <span>Deliver to: <strong>{pincodeDistrict} ({deliveryPincode})</strong></span>
            <span style={{ textDecoration: 'underline', color: '#c5a15b', marginLeft: '3px' }}>Change</span>
          </button>
        </div>
      </div>

      {/* 2. Navigation Bar — Warm Ivory with Antique Gold Detailing */}
      <header className="mn-header">
        <div className="mn-container mn-nav-container">

          {/* Mobile Toggle */}
          <button
            className="mn-mobile-toggle"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open Navigation"
          >
            <Menu size={26} />
          </button>

          {/* Brand Logo & Botanical Emblem */}
          <Link to="/" className="mn-brand">
            <div className="mn-brand-emblem">
              <Crown size={22} color="#c5a15b" />
            </div>
            <div className="mn-brand-text">
              <h1>Mother Nature</h1>
              <div className="mn-brand-sub">Ayurveda Royalty</div>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <ul className="mn-nav-links">
            <li>
              <Link to="/" className={`mn-nav-link ${location.pathname === '/' ? 'active' : ''}`}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/shop" className={`mn-nav-link ${location.pathname === '/shop' ? 'active' : ''}`}>
                Shop All
              </Link>
            </li>
            <li>
              <Link to="/shop?cat=heritage-rice" className="mn-nav-link">
                Heritage Rice
              </Link>
            </li>
            <li>
              <Link to="/shop?cat=ancient-millets" className="mn-nav-link">
                Ancient Millets
              </Link>
            </li>
            <li>
              <Link to="/shop?cat=native-sweeteners" className="mn-nav-link">
                Native Sweeteners
              </Link>
            </li>
            <li>
              <Link to="/shop?cat=cold-pressed-oils" className="mn-nav-link">
                Cold Pressed Oils
              </Link>
            </li>
            <li>
              <Link to="/#story" className="mn-nav-link"
              >
                  Our Story
                </Link>
            </li>

          </ul>

          {/* Search Bar */}
          <div className="mn-search-wrapper">
            <form onSubmit={handleSearchSubmit} className="mn-search-bar">
              <Search size={16} color="#722f37" />
              <input
                type="text"
                placeholder="Search products..."
                aria-label="Search products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 250)}
                className="mn-search-input"
              />
              <button type="submit" aria-label="Submit search"><ArrowRight size={18} /></button>
              {(searchQuery || submittedQuery) && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={clearSearch}
                  style={{ color: '#49352a', padding: '2px' }}
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Dropdown Live Results */}
            <AnimatePresence>
              {isSearchFocused && searchQuery.trim().length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    right: 0,
                    background: '#ffffff',
                    border: '1.5px solid var(--color-gold)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.75rem',
                    boxShadow: 'var(--shadow-card)',
                    maxHeight: '65vh',
                    overflowY: 'auto',
                    zIndex: 150
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-burgundy)', fontWeight: 700, padding: '4px 8px', letterSpacing: '1px', textTransform: 'uppercase' }}>
                    Search results
                  </div>
                  {!searchResults.length && <p>No products found. Try another name or category.</p>}
                  {searchResults.map(p => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => handleSelectProduct(p.id)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '0.6rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-ivory)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <img src={p.image} alt={p.name} style={{ width: '42px', height: '42px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--color-gold)' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-deep-brown)' }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-forest)', fontWeight: 500 }}>{p.tamilName} • {p.weight}</div>
                      </div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-burgundy)' }}>₹{p.price}</div>
                    </button>
                  ))}
                  <button type="button"
                    onClick={() => {
                      setIsSearchFocused(false);
                      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
                    }}
                    style={{
                      padding: '8px',
                      textAlign: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--color-burgundy)',
                      cursor: 'pointer',
                      borderTop: '1px dashed var(--border-gold)',
                      marginTop: '4px'
                    }}
                  >
                    View all results <ArrowRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Icons: Account, Wishlist, Cart */}
          <div className="mn-header-actions">

            {isAdmin && (
              <Link
                to="/admin"
                title="Admin Portal"
                aria-label="Admin Portal"
                className="mn-header-admin-link"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '0.4rem 0.85rem',
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, var(--color-burgundy) 0%, #4a151b 100%)',
                  color: '#fdfaf3',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  textDecoration: 'none',
                  boxShadow: '0 2px 8px rgba(92,26,34,0.3)',
                  border: '1px solid var(--border-gold)',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}
              >
                <ShieldCheck size={14} color="#e0c878" />
                <span>Admin Portal</span>
              </Link>
            )}

            <button
              className="mn-action-icon-btn"
              onClick={() => setIsAuthModalOpen(true)}
              title="Royal Sanctuary Account"
              aria-label="Your account"
            >
              <User size={19} />
              <span className="mn-account-button-label">Account</span>
            </button>

            <button
              className="mn-action-icon-btn"
              onClick={() => setIsWishlistOpen(true)}
              title="Saved Ayurvedic Treasures"
            >
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="mn-badge-counter">{wishlist.length}</span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              className="mn-cart-btn-royal"
              onClick={() => setIsCartOpen(true)}
              title="Shopping Cart"
            >
              <ShoppingBag size={18} color="#f5ebd7" />
              <span>₹{cartSubtotal}</span>
              {totalCartCount > 0 && (
                <span style={{
                  background: 'var(--color-gold)',
                  color: 'var(--color-burgundy-dark)',
                  padding: '1px 6px',
                  borderRadius: '10px',
                  fontSize: '0.72rem',
                  fontWeight: 800
                }}>
                  {totalCartCount}
                </span>
              )}
            </button>

          </div>

        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              className="mn-drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                bottom: 0,
                width: '85%',
                maxWidth: '340px',
                background: 'var(--color-ivory-pure)',
                borderRight: '2px solid var(--color-gold)',
                zIndex: 250,
                boxShadow: '10px 0 30px rgba(0,0,0,0.2)',
                display: 'flex',
                flexDirection: 'column',
                padding: '1.5rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div className="mn-brand">
                  <div className="mn-brand-emblem" style={{ width: '40px', height: '40px' }}>
                    <Crown size={19} color="#c5a15b" />
                  </div>
                  <div>
                    <div className="mn-brand-text">
                      <h1 style={{ fontSize: '1.25rem' }}>Mother Nature</h1>
                      <div className="mn-brand-sub">Ayurveda Royalty</div>
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} style={{ padding: '6px' }}>
                  <X size={22} color="#722f37" />
                </button>
              </div>

              {/* Mobile Search */}
              <form
                onSubmit={(e) => {
                  handleSearchSubmit(e);
                }}
                style={{ marginBottom: '1.5rem' }}
                className="mn-search-bar"
              >
                <Search size={16} color="#722f37" />
                <input
                  type="text"
                  placeholder="Search remedies..."
                  aria-label="Search products in menu"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mn-search-input"
                />
                <button type="submit" aria-label="Search"><ArrowRight size={20} /></button>
                {(searchQuery || submittedQuery) && <button type="button" aria-label="Clear search in menu" onClick={clearSearch}><X size={18} /></button>}
              </form>
              <Link to="/account" className="mn-btn mn-btn-forest" onClick={() => setIsMobileMenuOpen(false)}>My profile &amp; orders</Link>

              {/* Mobile Navigation Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', flex: 1, overflowY: 'auto' }}>
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-burgundy)' }}
                >
                  Home
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-burgundy)' }}
                >
                  Shop All Collections
                </Link>
                <Link
                  to="/shop?cat=heritage-rice"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontSize: '0.92rem', color: 'var(--color-deep-brown)', paddingLeft: '0.5rem' }}
                >
                  🌾 Heritage Rice
                </Link>
                <Link
                  to="/shop?cat=ancient-millets"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontSize: '0.92rem', color: 'var(--color-deep-brown)', paddingLeft: '0.5rem' }}
                >
                  🌱 Ancient Millets
                </Link>
                <Link
                  to="/shop?cat=native-sweeteners"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontSize: '0.92rem', color: 'var(--color-deep-brown)', paddingLeft: '0.5rem' }}
                >
                  🍯 Native Sweeteners
                </Link>
                <Link
                  to="/shop?cat=essential-minerals"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontSize: '0.92rem', color: 'var(--color-deep-brown)', paddingLeft: '0.5rem' }}
                >
                  🧂 Essential Minerals
                </Link>
                <Link
                  to="/shop?cat=forest-harvest"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontSize: '0.92rem', color: 'var(--color-deep-brown)', paddingLeft: '0.5rem' }}
                >
                  🌿 Forest Harvest
                </Link>
                <Link
                  to="/shop?cat=cold-pressed-oils"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontSize: '0.92rem', color: 'var(--color-deep-brown)', paddingLeft: '0.5rem' }}
                >
                  💧 Cold Pressed Oils
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      color: 'var(--color-burgundy)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <ShieldCheck size={18} color="#c5a15b" />
                    Admin Portal
                  </Link>
                )}

                <Link to="/#story" onClick={() => setIsMobileMenuOpen(false)} style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-burgundy)' }}
                >
                  Our Heritage Story
                </Link>

                <a
                  href="https://wa.me/919360013709?text=Hello%20Mother%20Nature%20Sanctuary"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-burgundy)' }}
                >
                  WhatsApp Consultation Desk
                </a>
              </div>

              {/* Delivery District Info */}
              <div style={{ paddingTop: '1.2rem', borderTop: '1px solid var(--border-gold)' }}>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsPincodeModalOpen(true);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--color-burgundy)', fontWeight: 600, marginBottom: '0.8rem' }}
                >
                  <MapPin size={16} color="#c5a15b" />
                  <span>Deliver to: {pincodeDistrict} ({deliveryPincode})</span>
                </button>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-brown-muted)' }}>
                  Handcrafted in Kanchipuram, Tamil Nadu
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
