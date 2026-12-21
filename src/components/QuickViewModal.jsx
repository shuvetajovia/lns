import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, ArrowRight, ImageOff } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const formatPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 });

export const QuickViewModal = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useShop();
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedVariant(quickViewProduct.variants?.[0] || null);
    setQty(1);
    const onKey = (e) => { if (e.key === 'Escape') setQuickViewProduct(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const isOutOfStock = Boolean(quickViewProduct.isOutOfStock || (quickViewProduct.stock !== undefined && quickViewProduct.stock <= 0));
  const price = selectedVariant ? selectedVariant.price : quickViewProduct.price;
  const oldPrice = selectedVariant ? selectedVariant.oldPrice : quickViewProduct.oldPrice;
  const discountPct = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    if (addToCart(quickViewProduct, qty, selectedVariant)) {
      setQuickViewProduct(null);
    }
  };

  return (
    <div className="mn-drawer-overlay" onClick={() => setQuickViewProduct(null)} style={{ display: 'grid', placeItems: 'center', padding: '16px' }}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="mn-quick-view-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="mn-qv-close" aria-label="Close quick view" onClick={() => setQuickViewProduct(null)}>
          <X size={20} />
        </button>
        <div className="mn-qv-grid">
          <div className="mn-qv-image-wrap">
            {quickViewProduct.image ? (
              <img src={quickViewProduct.image} alt={quickViewProduct.name} />
            ) : (
              <div className="mn-prod-image-empty"><ImageOff size={28} /><span>Photo unavailable</span></div>
            )}
            {discountPct > 0 && <span className="mn-badge mn-badge-gold" style={{ position: 'absolute', top: 12, left: 12 }}>{discountPct}% OFF</span>}
          </div>
          <div className="mn-qv-body">
            {quickViewProduct.dosha && <span className="mn-prod-dosha" style={{ alignSelf: 'flex-start', marginBottom: '0.5rem' }}>{quickViewProduct.dosha}</span>}
            <h2 id="quick-view-title" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--color-deep-brown)', marginBottom: '0.2rem' }}>
              {quickViewProduct.name}
            </h2>
            {quickViewProduct.tamilName && (
              <div style={{ fontSize: '0.88rem', color: 'var(--color-burgundy)', fontWeight: 600, marginBottom: '0.75rem' }}>
                {quickViewProduct.tamilName}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginBottom: '0.8rem' }}>
              <span style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--color-burgundy)' }}>{formatPrice.format(price)}</span>
              {oldPrice > price && <span className="mn-price-was">{formatPrice.format(oldPrice)}</span>}
              <span style={{ fontSize: '0.8rem', color: 'var(--color-brown-muted)' }}>
                ({selectedVariant ? selectedVariant.weight : quickViewProduct.weight})
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-brown-muted)', lineHeight: 1.55, marginBottom: '1rem' }}>
              {quickViewProduct.shortDesc || quickViewProduct.description}
            </p>
            {quickViewProduct.variants?.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--color-deep-brown)' }}>Select Pack Size</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {quickViewProduct.variants.map((v) => {
                    const active = selectedVariant?.weight === v.weight;
                    return (
                      <button
                        type="button"
                        key={v.weight}
                        onClick={() => setSelectedVariant(v)}
                        style={{
                          padding: '0.35rem 0.85rem',
                          borderRadius: 'var(--radius-pill)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          border: `1.5px solid ${active ? 'var(--color-burgundy)' : 'var(--border-gold)'}`,
                          background: active ? 'var(--color-burgundy)' : '#ffffff',
                          color: active ? '#ffffff' : 'var(--color-deep-brown)'
                        }}
                      >
                        {v.weight} · {formatPrice.format(v.price)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: 'auto' }}>
              {!isOutOfStock && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1.5px solid var(--border-gold)', borderRadius: 'var(--radius-pill)', padding: '4px 10px', background: '#ffffff' }}>
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty(q => Math.max(1, q - 1))}><Minus size={14} /></button>
                  <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty(q => Math.min(quickViewProduct.stock || 20, q + 1))}><Plus size={14} /></button>
                </div>
              )}
              <button type="button" className="mn-btn mn-btn-burgundy" disabled={isOutOfStock} onClick={handleAdd} style={{ flex: 1, minWidth: '150px' }}>
                <ShoppingBag size={16} />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Royal Bag'}</span>
              </button>
            </div>
            <Link
              to={`/product/${quickViewProduct.id}`}
              onClick={() => setQuickViewProduct(null)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '0.9rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-burgundy)' }}
            >
              <span>View Full Formulation Details</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
