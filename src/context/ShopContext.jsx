import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { AYURVEDA_CATEGORIES } from '../data/products';
import pinData from '../data/deliveryPincodes.json';
import { CloudService } from '../CloudService';
import { addCartItem, setCartQuantity } from '../lib/cart';
import { validateAddress } from '../lib/address';
import { useAuth } from './AuthContext';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const { authUser } = useAuth();
  return <CustomerShopProvider key={authUser?.id || 'signed-out'}>{children}</CustomerShopProvider>;
};
const readStorage = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const CustomerShopProvider = ({ children }) => {
  const { authUser, isAdmin } = useAuth();
  const storageKey = (kind) => `mn_${kind}_${authUser?.id || 'guest'}`;
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [areas, setAreas] = useState([]);
  const [zonesError, setZonesError] = useState('');
  const [catalogError, setCatalogError] = useState('');
  const refreshAreas = async () => {
    try { const value = await CloudService.getAreas(); setAreas(value); setZonesError(''); return value; }
    catch (error) { setAreas([]); setZonesError(error.message); throw error; }
  };
  const refreshProfile = async () => {
    try { const value = await CloudService.getProfile(authUser.id); setProfile(value); setProfileError(''); }
    catch (error) { setProfileError(error.message); }
  };
  useEffect(() => { if (authUser) refreshProfile(); refreshAreas().catch(() => {}); }, []);
  // Products
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Sync with Cloud Supabase
  const refreshProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const cloudProds = await CloudService.getProducts();
      setProducts(cloudProds);
      setCatalogError('');
    } catch (error) {
      setProducts([]);
      setCatalogError(error.message);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  // Dynamic Product Management (Admin Actions)
  const addProduct = async (productData) => {
    try {
      const created = await CloudService.addProduct(productData);
      setProducts(prev => [...prev, created]);
      showToast(`Added ${created.name} to catalog!`, "success");
      return created;
    } catch (err) {
      showToast(`Failed to add product: ${err.message}`, "error");
      throw err;
    }
  };

  const updateProduct = async (id, productData) => {
    try {
      const updated = await CloudService.updateProduct(id, productData);
      setProducts(prev => prev.map(p => p.id === id ? updated : p));
      showToast(`Updated ${updated.name}!`, "success");
      return updated;
    } catch (err) {
      showToast(`Failed to update: ${err.message}`, "error");
      throw err;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await CloudService.deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      showToast("Product removed from catalog", "info");
      return true;
    } catch (err) {
      showToast(`Failed to delete: ${err.message}`, "error");
      throw err;
    }
  };

  const restockProduct = async (id, newStock) => {
    try {
      const updated = await CloudService.restockProduct(id, newStock);
      setProducts(prev => prev.map(p => p.id === id ? updated : p));
      showToast(`Restocked ${updated.name} to ${updated.stock} units!`, "success");
      return updated;
    } catch (err) {
      showToast(`Restock failed: ${err.message}`, "error");
      throw err;
    }
  };

  const setOutOfStock = async (id) => {
    try {
      const updated = await CloudService.setOutOfStock(id);
      setProducts(prev => prev.map(p => p.id === id ? updated : p));
      showToast(`Marked ${updated.name} as Out of Stock`, "info");
      return updated;
    } catch (err) {
      showToast(`Action failed: ${err.message}`, "error");
      throw err;
    }
  };


  // Cart State (stored in localStorage)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey('cart'));
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const guestCart = useRef(authUser && !isAdmin ? readStorage('mn_cart_guest', []) : []);
  useEffect(() => {
    if (isLoadingProducts || catalogError || !guestCart.current.length) return;
    const pending = guestCart.current;
    guestCart.current = [];
    const merged = pending.reduce((next, item) => {
      const product = products.find(row => row.id === item.id);
      if (!product || product.isOutOfStock || product.stock <= 0) return next;
      const variant = product.variants.find(row => row.weight === item.variantWeight);
      if (!variant && item.variantWeight !== product.weight) return next;
      try { return addCartItem(next, product, item.qty, variant); } catch { return next; }
    }, cart);
    setCart(merged);
    try {
      localStorage.setItem(storageKey('cart'), JSON.stringify(merged));
      localStorage.removeItem('mn_cart_guest');
    } catch { /* Keep the merged cart in memory. */ }
  }, [isLoadingProducts, catalogError, products, cart]);

  // Wishlist State
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey('wishlist'));
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const user = {
    loggedIn: !!authUser,
    name: profile?.full_name || authUser?.user_metadata?.full_name || '',
    email: authUser?.email || '',
    phone: profile?.phone || authUser?.user_metadata?.phone || '',
    address: profile?.address || {}
  };
  const setUser = async (updater) => {
    const next = typeof updater === 'function' ? updater(user) : updater;
    validateAddress(next.address, areas.map(area => area.district), pinData);
    const saved = await CloudService.saveProfile(authUser.id, next);
    setProfile(saved);
  };

  // Pincode Verification State
  const [deliveryPincode, setDeliveryPincode] = useState(() => {
    return readStorage(storageKey('pincode'), '600001');
  });
  const [pincodeDistrict, setPincodeDistrict] = useState("Chennai");
  const [isPincodeValid, setIsPincodeValid] = useState(true);

  // Validate initial pincode
  useEffect(() => {
    if (deliveryPincode && deliveryPincode.length === 6) {
      const dist = pinData[deliveryPincode];
      if (dist && areas.some(area => area.district.toLowerCase() === dist.toLowerCase())) {
        const formatted = dist.charAt(0).toUpperCase() + dist.slice(1).toLowerCase();
        setPincodeDistrict(formatted);
        setIsPincodeValid(true);
      } else {
        setIsPincodeValid(false);
      }
    }
  }, [deliveryPincode, areas]);

  const checkPincode = (code) => {
    const clean = String(code).replace(/\D/g, '').slice(0, 6);
    if (clean.length === 6) {
      const dist = pinData[clean];
      if (dist && !zonesError && areas.some(area => area.district.toLowerCase() === dist.toLowerCase())) {
        const formatted = dist.charAt(0).toUpperCase() + dist.slice(1).toLowerCase();
        setDeliveryPincode(clean);
        setPincodeDistrict(formatted);
        setIsPincodeValid(true);
        try { localStorage.setItem(storageKey('pincode'), JSON.stringify(clean)); } catch { /* Storage may be unavailable in private browsing. */ }
        return { valid: true, district: formatted, message: `Delivery available in ${formatted}.` };
      } else {
        setIsPincodeValid(false);
        return { valid: false, message: "We currently deliver exclusively across Tamil Nadu. Please check your pincode." };
      }
    }
    return { valid: false, message: "Please enter a valid 6-digit pincode." };
  };

  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState({ code: "NATURE10", discountPercent: 10, isApplied: false });

  // UI Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => readStorage(storageKey('recent'), []));
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const recordRecentlyViewed = (productId) => {
    const id = Number(productId);
    if (!Number.isFinite(id)) return;
    setRecentlyViewedIds(prev => {
      if (prev[0] === id) return prev;
      const next = [id, ...prev.filter(item => item !== id)].slice(0, 6);
      try { localStorage.setItem(storageKey('recent'), JSON.stringify(next)); } catch { /* Keep in memory. */ }
      return next;
    });
  };

  // Toast Notification System
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  // Each signed-in account has separate local cart and wishlist storage.
  useEffect(() => { try { localStorage.setItem(storageKey('cart'), JSON.stringify(cart)); } catch { /* Keep in memory. */ } }, [cart]);
  useEffect(() => { try { localStorage.setItem(storageKey('wishlist'), JSON.stringify(wishlist)); } catch { /* Keep in memory. */ } }, [wishlist]);

  // Cart operations
  const addToCart = (product, quantity = 1, variant = null) => {
    try {
      const latest = products.find(row => row.id === product.id);
      if (!latest) throw new Error('This product is no longer in the catalog.');
      const next = addCartItem(cart, latest, quantity, variant);
      setCart(next);
      showToast(`${latest.name} added to your cart.`);
      return true;
    } catch (error) { showToast(error.message, 'error'); return false; }
  };

  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
    showToast("Item removed from your cart", "info");
  };

  const updateCartQty = (cartId, quantity) => {
    try { setCart(setCartQuantity(cart, products, cartId, quantity)); }
    catch (error) { showToast(error.message, 'error'); }
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist operations
  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.id === product.id);
      if (exists) {
        showToast(`Removed from Wishlist`, "info");
        return prev.filter(item => item.id !== product.id);
      } else {
        showToast(`Saved ${product.name} to Wishlist! ❤️`);
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId) => wishlist.some(i => i.id === productId);

  // Apply Coupon
  const applyCoupon = (code) => {
    const clean = code.trim().toUpperCase();
    if (clean === "NATURE10") {
      setAppliedCoupon({ code: "NATURE10", discountPercent: 10, isApplied: true });
      showToast("Coupon NATURE10 applied! 10% instant discount saved. 🎉");
      return { success: true, message: "10% discount applied!" };
    } else if (clean === "FIRSTHARVEST") {
      setAppliedCoupon({ code: "FIRSTHARVEST", discountPercent: 15, isApplied: true });
      showToast("Coupon FIRSTHARVEST applied! 15% discount saved. 🎉");
      return { success: true, message: "15% discount applied!" };
    } else {
      showToast("Invalid coupon code. Try NATURE10", "error");
      return { success: false, message: "Invalid coupon. Use NATURE10" };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon({ code: "", discountPercent: 0, isApplied: false });
    showToast("Coupon removed", "info");
  };

  // Cart Totals Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (appliedCoupon.isApplied && appliedCoupon.discountPercent > 0) {
      return Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100);
    }
    return 0;
  }, [cartSubtotal, appliedCoupon]);

  const deliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= 999 ? 0 : 50;
  }, [cartSubtotal, cart.length]);

  const freeDeliveryThreshold = 999;
  const amountNeededForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);

  const cartTotal = useMemo(() => {
    if (cart.length === 0) return 0;
    return Math.max(0, cartSubtotal - discountAmount + deliveryFee);
  }, [cartSubtotal, discountAmount, deliveryFee, cart.length]);

  const totalCartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }, [cart]);

  return (
    <ShopContext.Provider
      value={{
        products,
        categories: AYURVEDA_CATEGORIES,
        deliveryDistricts: areas.map(area => area.district),
        catalogError, zonesError, profileError, refreshProfile, refreshAreas, profile,
        isLoadingProducts,
        refreshProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,
        setOutOfStock,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartSubtotal,
        discountAmount,
        deliveryFee,
        cartTotal,
        totalCartCount,
        freeDeliveryThreshold,
        amountNeededForFreeDelivery,
        appliedCoupon,
        couponCode,
        setCouponCode,
        applyCoupon,
        removeCoupon,
        wishlist,
        toggleWishlist,
        isInWishlist,
        user,
        setUser,
        deliveryPincode,
        pincodeDistrict,
        isPincodeValid,
        checkPincode,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isPincodeModalOpen,
        setIsPincodeModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        quickViewProduct,
        setQuickViewProduct,
        recentlyViewedIds,
        recordRecentlyViewed,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        toast,
        showToast
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
};
