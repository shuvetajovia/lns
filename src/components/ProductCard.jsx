import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Plus, Minus, ImageOff, Eye } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { motion } from 'framer-motion';
const formatPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 });

export const ProductCard = ({ product }) => {
  const [failedImage, setFailedImage] = useState(null);
  const navigate = useNavigate();
  const {
    addToCart,
    cart,
    updateCartQty,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
    recordRecentlyViewed
  } = useShop();

  const isOutOfStock = Boolean(product.isOutOfStock || (product.stock !== undefined && product.stock <= 0));
  const isFavorite = isInWishlist(product.id);
  const cartItem = cart.find(item => item.id === product.id && (!item.variantWeight || item.variantWeight === product.weight));
  const discountPct = product.oldPrice > product.price ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
  const discountBadge = product.discount || (discountPct > 0 ? `${discountPct}% OFF` : '');
  const weightUnitLabel = /(ml|l)$/i.test((product.weight || '').trim()) ? 'Volume' : 'Net wt.';

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
  };

  return (
    <motion.div
      className="mn-product-card"
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
    >
      {/* Product Image & Badges */}
      <div className="mn-prod-image-wrap" onClick={handleCardClick} style={{ position: 'relative' }}>
        {product.image && failedImage !== product.image ? <img
          src={product.image}
          alt={product.name}
          className="mn-prod-image"
          style={isOutOfStock ? { filter: 'grayscale(40%) opacity(0.85)' } : {}}
          loading="lazy"
          onError={() => setFailedImage(product.image)}
        /> : <div className="mn-prod-image-empty"><ImageOff aria-hidden="true" size={24} /><span>Photo unavailable</span></div>}

        {/* Top Badges */}
        <div className="mn-prod-badges-top">
          {isOutOfStock ? (
            <span className="mn-badge" style={{ background: '#842029', color: '#ffffff', fontWeight: 800 }}>
              OUT OF STOCK
            </span>
          ) : (
            <>
              {product.badge && (
                <span className="mn-badge mn-badge-burgundy">
                  {product.badge}
                </span>
              )}
              {discountBadge && (
                <span className="mn-badge mn-badge-gold">
                  {discountBadge}
                </span>
              )}
            </>
          )}
        </div>

        {/* Quick View & Wishlist Buttons */}
        <div className="mn-prod-card-floating-actions">
          <button
            type="button"
            className="mn-prod-wishlist-btn"
            onClick={(e) => {
              e.stopPropagation();
              recordRecentlyViewed(product.id);
              setQuickViewProduct(product);
            }}
            title={`Quick view ${product.name}`}
            aria-label={`Quick view ${product.name}`}
          >
            <Eye size={17} color="#6b5548" />
          </button>
          <button
            type="button"
            className={`mn-prod-wishlist-btn ${isFavorite ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            title={isFavorite ? "Remove from Saved" : "Save to Favorites"}
            aria-label="Save to Wishlist"
          >
            <Heart
              size={18}
              fill={isFavorite ? "var(--color-burgundy)" : "none"}
              color={isFavorite ? "var(--color-burgundy)" : "#6b5548"}
            />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="mn-prod-body">

        {/* Dosha Pill */}
        <div className="mn-prod-rating-row">
          {product.dosha && (
            <span className="mn-prod-dosha">{product.dosha}</span>
          )}
        </div>

        {/* Product Names (English & Authentic Tamil) */}
        <h3 className="mn-prod-title" onClick={handleCardClick}>
          {product.name}
        </h3>
        {product.tamilName && (
          <div className="mn-prod-subtitle">
            {product.tamilName}
          </div>
        )}

        {/* Short Ayurvedic Description */}
        <p className="mn-prod-desc-short">
          {product.shortDesc || product.description}
        </p>

        {/* Price & Primary Purchase Action */}
        <div className="mn-prod-bottom-row">
          <div>
            <div className="mn-prod-price-box">
              <span className="mn-price-now">{formatPrice.format(product.price)}</span>
              {product.oldPrice > product.price && (
                <span className="mn-price-was">{formatPrice.format(product.oldPrice)}</span>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.74rem', color: 'var(--color-brown-muted)', fontWeight: 600 }}>
                {weightUnitLabel}: {product.weight}
              </span>
              <span style={{ fontSize: '0.68rem', color: '#b91c1c', fontWeight: 800, minHeight: '1.15em' }}>
                {!isOutOfStock && product.stock > 0 && product.stock <= 5 ? `Only ${product.stock} left!` : ''}
              </span>
            </div>
          </div>

          {/* Add to Cart or Quantity Controls */}
          {isOutOfStock ? (
            <button
              className="mn-btn-add-cart-card"
              disabled
              style={{
                background: '#e4ddd3',
                color: '#82766d',
                border: '1px solid #d2c5b7',
                cursor: 'not-allowed',
                boxShadow: 'none',
                opacity: 0.9
              }}
            >
              <span>Out of Stock</span>
            </button>
          ) : cartItem ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--color-ivory)',
              border: '1px solid var(--color-gold)',
              borderRadius: 'var(--radius-pill)',
              padding: '2px 8px'
            }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateCartQty(cartItem.cartId, cartItem.qty - 1);
                }}
                style={{ color: 'var(--color-burgundy)', padding: '2px 4px' }}
                aria-label="Decrease quantity"
              >
                <Minus size={13} />
              </button>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-deep-brown)' }}>
                {cartItem.qty}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateCartQty(cartItem.cartId, cartItem.qty + 1);
                }}
                style={{ color: 'var(--color-burgundy)', padding: '2px 4px' }}
                aria-label="Increase quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <button
              className="mn-btn-add-cart-card"
              onClick={handleAddToCart}
            >
              <ShoppingBag size={14} color="#f5ebd7" />
              <span>Add to Cart</span>
            </button>
          )}

        </div>

      </div>
    </motion.div>
  );
};
