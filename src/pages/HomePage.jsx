import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crown,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  Leaf,
  Wheat,
  Droplets,
  MapPin,
  CheckCircle2,
  Package,
  Lock
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from '../components/ProductCard';
import { AYURVEDA_STORY, INGREDIENT_SPOTLIGHT } from '../data/products';
import { motion, AnimatePresence } from 'framer-motion';

const HERO_SLIDES = [
  {
    tag: 'The Royal Ayurvedic Apothecary',
    headlineTop: "Nature's Wisdom.",
    headlineAccent: "India's Timeless Tradition.",
    subtext: 'Discover thoughtfully sourced natural essentials inspired by the ancient wisdom of Ayurveda. Sourced directly from heirloom seed conservators and traditional wooden mills in Tamil Nadu.',
    ctaLabel: 'Shop the Collection',
    ctaPath: '/shop',
    image: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=1000',
    imageAlt: 'Ayurvedic herbs, brass bowl, turmeric and natural apothecary ingredients',
    badgeTitle: 'Kanchipuram Heritage',
    badgeSubtitle: 'Handcrafted in Small Batches'
  },
  {
    tag: 'Heirloom Paddy & Millets',
    headlineTop: 'Unpolished Native Grains.',
    headlineAccent: 'Nourishment From Roots.',
    subtext: 'Karuppu Kavuni, Mappillai Samba, and ancient rainfed millets milled with zero bleaching. Enjoy Free Royal Delivery above ₹999 or apply code NATURE10.',
    ctaLabel: 'Explore Heritage Rice',
    ctaPath: '/shop?cat=heritage-rice',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=1000',
    imageAlt: 'Unpolished traditional heritage rice grains',
    badgeTitle: '100% Unpolished',
    badgeSubtitle: 'Natural Bran Preserved'
  },
  {
    tag: 'Cold-Pressed & Forest Harvest',
    headlineTop: 'Pure Wood-Pressed Oils.',
    headlineAccent: 'Raw Palm & Wild Honey.',
    subtext: 'Traditional Mara Chekku sesame and coconut oils alongside chemical-free palm jaggery and wild forest honey for everyday wellness.',
    ctaLabel: 'Browse Oils & Sweeteners',
    ctaPath: '/shop?cat=cold-pressed-oils',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=1000',
    imageAlt: 'Cold-pressed wooden mill oil bottles and botanicals',
    badgeTitle: 'Mara Chekku Pure',
    badgeSubtitle: 'Zero Refined Solvents'
  }
];

const COLLECTION_TABS = [
  { id: 'all', label: 'All Featured' },
  { id: 'heritage-rice', label: 'Heritage Rice' },
  { id: 'ancient-millets', label: 'Ancient Millets' },
  { id: 'native-sweeteners', label: 'Native Sweeteners' },
  { id: 'cold-pressed-oils', label: 'Cold Pressed Oils' }
];

export const HomePage = () => {
  const navigate = useNavigate();
  const {
    products,
    categories,
    deliveryPincode,
    pincodeDistrict,
    setIsPincodeModalOpen,
    recentlyViewedIds,
  } = useShop();

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [activeCollectionTab, setActiveCollectionTab] = useState('all');

  useEffect(() => {
    if (heroPaused) return undefined;
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroPaused]);

  const activeSlide = HERO_SLIDES[heroIndex];
  const featuredProducts = (activeCollectionTab === 'all'
    ? products
    : products.filter(p => p.categoryId === activeCollectionTab)
  ).slice(0, 6);
  const recentlyViewedProducts = recentlyViewedIds
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div className="mn-homepage">

      {/* ===================================================================
          1. HERO CAROUSEL (COMPACT CROSS-FADE & ZOOM WITH PAUSE CONTROL)
          =================================================================== */}
      <section className="mn-hero" aria-roledescription="carousel" aria-label="Featured collections">
        <div className="mn-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={heroIndex}
              className="mn-hero-grid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
            >

              {/* Left Content */}
              <div>
                <div className="mn-hero-tag">
                  <Crown size={14} color="#c5a15b" />
                  <span>{activeSlide.tag}</span>
                </div>

                <h1 className="mn-hero-headline">
                  {activeSlide.headlineTop} <br />
                  <em>{activeSlide.headlineAccent}</em>
                </h1>

                <p className="mn-hero-subtext">
                  {activeSlide.subtext}
                </p>

                {/* CTAs */}
                <div className="mn-hero-cta-group">
                  <button
                    className="mn-btn mn-btn-burgundy"
                    onClick={() => navigate(activeSlide.ctaPath)}
                  >
                    <span>{activeSlide.ctaLabel}</span>
                    <ArrowRight size={16} />
                  </button>

                  <button
                    className="mn-btn mn-btn-gold-outline"
                    onClick={() => {
                      const el = document.getElementById('story');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <span>Discover Our Story</span>
                  </button>
                </div>

                {/* Trust Pillars Underneath */}
                <div className="mn-hero-pillars">
                  <div className="mn-pillar-item">
                    <div className="mn-pillar-icon">
                      <Leaf size={16} />
                    </div>
                    <div className="mn-pillar-text">
                      100% Traditional<br />Native Grains
                    </div>
                  </div>

                  <div className="mn-pillar-item">
                    <div className="mn-pillar-icon">
                      <Droplets size={16} />
                    </div>
                    <div className="mn-pillar-text">
                      Wood-Pressed<br />Pure Tailams
                    </div>
                  </div>

                  <div className="mn-pillar-item">
                    <div className="mn-pillar-icon">
                      <ShieldCheck size={16} />
                    </div>
                    <div className="mn-pillar-text">
                      Zero Sulphur<br />Unpolished Bran
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Visual: Premium Still Life of Ayurvedic Herbs & Vessels */}
              <div className="mn-hero-visual">
                <div className="mn-hero-frame">
                  <motion.img
                    key={`img-${heroIndex}`}
                    initial={{ scale: 1.04, opacity: 0.85 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    src={activeSlide.image}
                    alt={activeSlide.imageAlt}
                  />

                  {/* Floating Heritage Badge */}
                  <div className="mn-hero-floating-card">
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: 'var(--color-burgundy)',
                      color: 'var(--color-gold-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid var(--color-gold)'
                    }}>
                      <Crown size={19} />
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 700, color: 'var(--color-deep-brown)' }}>
                        {activeSlide.badgeTitle}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--color-forest)', fontWeight: 600 }}>
                        {activeSlide.badgeSubtitle}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          </AnimatePresence>

          {/* Carousel Controls (Prev / Dots / Pause-Play / Next) */}
          <div className="mn-hero-controls">
            <button
              type="button"
              className="mn-hero-ctrl-btn"
              aria-label="Previous slide"
              onClick={() => setHeroIndex(prev => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            >
              <ChevronLeft size={16} />
            </button>
            <div className="mn-hero-dots" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  type="button"
                  key={slide.tag}
                  role="tab"
                  aria-selected={heroIndex === idx}
                  aria-label={`Slide ${idx + 1}: ${slide.tag}`}
                  className={`mn-hero-dot ${heroIndex === idx ? 'active' : ''}`}
                  onClick={() => setHeroIndex(idx)}
                />
              ))}
            </div>
            <button
              type="button"
              className="mn-hero-ctrl-btn"
              aria-label={heroPaused ? 'Play hero slideshow' : 'Pause hero slideshow'}
              onClick={() => setHeroPaused(p => !p)}
            >
              {heroPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button
              type="button"
              className="mn-hero-ctrl-btn"
              aria-label="Next slide"
              onClick={() => setHeroIndex(prev => (prev + 1) % HERO_SLIDES.length)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================
          2. SHOP BY CATEGORY (REFINED CARDS WITH THIN GOLD BORDERS)
          =================================================================== */}
      <section className="mn-categories-section">
        <div className="mn-container">

          <div className="mn-section-header">
            <div className="mn-section-ornament">
              <span className="mn-ornament-line" />
              <Crown size={16} color="#c5a15b" />
              <span className="mn-ornament-line" />
            </div>
            <span className="mn-section-subtitle">Classical Classifications</span>
            <h2 className="mn-section-title">Shop by Ayurvedic Category</h2>
            <p className="mn-section-desc">
              Curated according to traditional Ayurvedic rasas, doshic balance, and ancestral nourishment rituals.
            </p>
          </div>

          <div className="mn-category-grid">
            {categories.filter(c => c.id !== 'all').map(cat => (
              <div
                key={cat.id}
                className="mn-category-card"
                onClick={() => navigate(`/shop?cat=${cat.id}`)}
              >
                <div className="mn-cat-circle">
                  <img src={cat.image} alt={cat.name} />
                </div>
                <h3 className="mn-cat-title">{cat.name}</h3>
                <div className="mn-cat-subtitle">{cat.subtitle}</div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ===================================================================
          3. FEATURED PRODUCT GRID
          =================================================================== */}
      <section className="mn-products-section">
        <div className="mn-container">

          <div className="mn-section-header">
            <div className="mn-section-ornament">
              <span className="mn-ornament-line" />
              <Sparkles size={16} color="#c5a15b" />
              <span className="mn-ornament-line" />
            </div>
            <span className="mn-section-subtitle">Revered Harvests</span>
            <h2 className="mn-section-title">Explore Our Collection</h2>
            <p className="mn-section-desc">
              Browse heritage rice, native millets, oils, and pantry essentials.
            </p>
          </div>

          <div className="mn-collection-tabs" role="tablist" aria-label="Filter homepage collection">
            {COLLECTION_TABS.map(tab => (
              <button
                type="button"
                key={tab.id}
                role="tab"
                aria-selected={activeCollectionTab === tab.id}
                className={`mn-collection-tab ${activeCollectionTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveCollectionTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCollectionTab}
              className="mn-products-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          </AnimatePresence>

          <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
            <button
              className="mn-btn mn-btn-burgundy"
              onClick={() => navigate('/shop')}
            >
              <span>Explore All {products.length} Ayurvedic Formulations</span>
              <ArrowRight size={16} />
            </button>
          </div>

        </div>
      </section>

      {/* ===================================================================
          3B. RECENTLY VIEWED PRODUCTS (WHEN AVAILABLE)
          =================================================================== */}
      {recentlyViewedProducts.length > 0 && (
        <section className="mn-products-section" style={{ paddingTop: 0 }}>
          <div className="mn-container">
            <div className="mn-section-header">
              <span className="mn-section-subtitle">Continue Exploring</span>
              <h2 className="mn-section-title">Recently Viewed Formulations</h2>
            </div>
            <div className="mn-products-grid">
              {recentlyViewedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================
          4. BRAND STORY SECTION (FOREST GREEN WITH GOLD BOTANICAL ACCENTS)
          =================================================================== */}
      <section id="story" className="mn-brand-story-section">
        <div className="mn-container">
          <div className="mn-brand-story-grid">

            <div className="mn-brand-story-content">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.8rem' }}>
                <Crown size={18} color="#dfc58a" />
                <span className="mn-section-subtitle" style={{ color: '#dfc58a' }}>The Sanctuary Scroll</span>
              </div>

              <h2>{AYURVEDA_STORY.title}</h2>

              {AYURVEDA_STORY.paragraphs.map((p, idx) => (
                <p key={idx} className="mn-brand-story-text">
                  {p}
                </p>
              ))}

              <div className="mn-brand-story-stats">
                {AYURVEDA_STORY.stats.map((st, i) => (
                  <div key={i} className="mn-stat-box">
                    <div className="mn-stat-val">{st.value}</div>
                    <div className="mn-stat-lbl">{st.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '2.5rem' }}>
                <button
                  className="mn-btn mn-btn-gold-outline"
                  style={{ borderColor: 'var(--color-gold)', color: '#ffffff' }}
                  onClick={() => navigate('/shop')}
                >
                  <span>Explore Our Collection</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Visual Frame */}
            <div style={{ position: 'relative' }}>
              <div style={{
                borderRadius: '24px',
                border: '2px solid var(--color-gold)',
                padding: '10px',
                background: 'rgba(255,255,255,0.06)',
                boxShadow: 'var(--shadow-royal)'
              }}>
                <img
                  src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=900"
                  alt="Traditional Indian Ayurvedic apothecary"
                  style={{ borderRadius: '16px', height: '440px', width: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================
          5. INGREDIENT SPOTLIGHT (NEEM, TULSI, TURMERIC, AMLA, ASHWAGANDHA)
          =================================================================== */}
      <section className="mn-ingredients-section">
        <div className="mn-container">

          <div className="mn-section-header">
            <div className="mn-section-ornament">
              <span className="mn-ornament-line" />
              <Leaf size={16} color="#c5a15b" />
              <span className="mn-ornament-line" />
            </div>
            <span className="mn-section-subtitle">Sacred Botanicals</span>
            <h2 className="mn-section-title">Ayurvedic Ingredient Spotlight</h2>
            <p className="mn-section-desc">
              Understand the ancient energetic profiles and therapeutic virtues of classical medicinal plants.
            </p>
          </div>

          <div className="mn-ingredients-grid">
            {INGREDIENT_SPOTLIGHT.map(ing => (
              <div key={ing.id} className="mn-ingredient-card">
                <img src={ing.image} alt={ing.name} className="mn-ing-image" />
                <div className="mn-ing-body">
                  <h3 className="mn-ing-title">{ing.name}</h3>
                  <div className="mn-ing-sanskrit">{ing.sanskrit}</div>
                  <p className="mn-ing-desc">{ing.description}</p>

                  <ul className="mn-ing-benefits-list">
                    {ing.benefits.map((b, bi) => (
                      <li key={bi} className="mn-ing-benefit-item">
                        <CheckCircle2 size={13} color="#344b35" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => navigate('/shop')}
                    style={{
                      marginTop: '1.2rem',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--color-burgundy)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    <span>View Formulations</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ===================================================================
          6. PINCODE VERIFICATION HUB (TAMIL NADU DELIVERY EXPRESS)
          =================================================================== */}
      <section style={{ padding: '3.5rem 0', background: 'var(--color-ivory)' }}>
        <div className="mn-container">
          <div style={{
            background: 'var(--color-ivory-pure)',
            border: '1.5px solid var(--color-gold)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.5rem 3rem',
            boxShadow: 'var(--shadow-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2.5rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.4rem' }}>
              <div style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: 'var(--color-burgundy)',
                color: 'var(--color-gold-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--color-gold)',
                flexShrink: 0
              }}>
                <MapPin size={26} />
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--color-deep-brown)', marginBottom: '0.2rem' }}>
                  Verify Tamil Nadu Direct Harvest Delivery
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-brown-muted)' }}>
                  Enter your PIN code to check whether delivery is available in your district.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-forest)', fontWeight: 600 }}>
                Current Route: <strong>{pincodeDistrict} ({deliveryPincode})</strong>
              </span>
              <button
                className="mn-btn mn-btn-burgundy mn-btn-sm"
                onClick={() => setIsPincodeModalOpen(true)}
              >
                Change Pincode
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          8. TRUST & SUSTAINABILITY SECTION
          =================================================================== */}
      <section className="mn-trust-section">
        <div className="mn-container">

          <div className="mn-trust-grid">
            <div className="mn-trust-card">
              <div className="mn-trust-card-icon">
                <Wheat size={26} />
              </div>
              <h4 className="mn-trust-card-title">Verified Organic Sourcing</h4>
              <p className="mn-trust-card-desc">
                Organically cultivated with traditional bio-compost and zero synthetic pesticides on certified heirloom farmland.
              </p>
            </div>

            <div className="mn-trust-card">
              <div className="mn-trust-card-icon">
                <Leaf size={26} />
              </div>
              <h4 className="mn-trust-card-title">Full Ingredient Transparency</h4>
              <p className="mn-trust-card-desc">
                100% of botanical ingredients and wood-pressed tailams are declared clearly without undisclosed excipients.
              </p>
            </div>

            <div className="mn-trust-card">
              <div className="mn-trust-card-icon">
                <Package size={26} />
              </div>
              <h4 className="mn-trust-card-title">Responsible Glass Packaging</h4>
              <p className="mn-trust-card-desc">
                Food-grade, recyclable, and moisture-barrier packaging that honors mother nature without plastic leeching.
              </p>
            </div>

            <div className="mn-trust-card">
              <div className="mn-trust-card-icon">
                <Lock size={26} />
              </div>
              <h4 className="mn-trust-card-title">Online payments unavailable</h4>
              <p className="mn-trust-card-desc">
                You can browse products, build a cart, and save your delivery details.
              </p>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
