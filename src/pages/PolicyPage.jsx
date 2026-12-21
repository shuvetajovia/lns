import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, FileText, ArrowLeft } from 'lucide-react';

const POLICIES = {
  shipping: {
    title: 'Shipping & Delivery Policy',
    icon: Truck,
    summary: 'Delivery coverage and dispatch details across active Tamil Nadu districts.',
    points: [
      'We currently deliver exclusively to verified active districts in Tamil Nadu. Use the Pincode Checker in the header or checkout page to confirm availability in your area.',
      'Free delivery applies automatically on carts of ₹999 or more; a ₹50 safe packaging and delivery fee applies below ₹999.',
      'Online payments and automated order dispatch are currently awaiting payment gateway setup. You can save your cart and delivery address in your account.',
      'For delivery enquiries, reach our Kanchipuram support desk on +91 93600 13709.'
    ]
  },
  returns: {
    title: 'Cancellation, Return & Refund Policy',
    icon: RotateCcw,
    summary: 'How order cancellation requests and verified refunds are handled.',
    points: [
      'Once online ordering is enabled, customers may request cancellation on Pending or Processing orders from the Your Account page.',
      'Cancellation of paid orders requires a verified refund recorded by our store administration.',
      'For damaged or missing items on delivered packages, contact our support helpline (+91 93600 13709) within 48 hours of delivery with your order details.'
    ]
  },
  privacy: {
    title: 'Privacy Policy',
    icon: ShieldCheck,
    summary: 'How customer profile, address, and preference data are stored.',
    points: [
      'Account credentials, customer profile details (name, Indian mobile number, and saved delivery address), and newsletter preferences are stored securely in our Supabase database with Row Level Security.',
      'Cart and wishlist items are stored locally in your browser per signed-in account so you can continue shopping across visits.',
      'We do not store payment card secrets in the browser or expose customer records across accounts.'
    ]
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    summary: 'General terms for browsing and using the Mother Nature storefront.',
    points: [
      'Product listings, stock availability, and variant pricing are fetched directly from our store catalog.',
      'Online payments are currently disabled until payment gateway onboarding is completed; no charge is processed or simulated on this storefront.',
      'Classical Ayurvedic descriptions on product pages are for traditional dietary information only and are not medical advice.'
    ]
  }
};

export const PolicyPage = () => {
  const { type } = useParams();
  const policy = POLICIES[type] || POLICIES.shipping;
  const Icon = policy.icon;

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', background: 'var(--color-ivory)' }}>
      <div className="mn-container" style={{ maxWidth: '780px' }}>
        <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-burgundy)', fontWeight: 600, marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Shop</span>
        </Link>
        <article style={{ background: 'var(--color-ivory-pure)', border: '1.5px solid var(--border-gold)', borderRadius: 'var(--radius-lg)', padding: '2rem', boxShadow: 'var(--shadow-card)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.8rem', color: 'var(--color-burgundy)' }}>
            <Icon size={24} />
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', margin: 0 }}>{policy.title}</h1>
          </div>
          <p style={{ color: 'var(--color-brown-muted)', marginBottom: '1.5rem' }}>{policy.summary}</p>
          <ul style={{ display: 'grid', gap: '0.9rem', paddingLeft: '1.2rem', color: 'var(--color-deep-brown)', lineHeight: 1.65 }}>
            {policy.points.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
};
