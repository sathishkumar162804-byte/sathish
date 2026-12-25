import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const { isAuthenticated, openAuthModal } = useAuth();
  const [cart, setCart] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const refreshCart = useCallback(async (couponOverride) => {
    if (!isAuthenticated) {
      setCart(null);
      return null;
    }
    const code = couponOverride !== undefined ? couponOverride : appliedCoupon;
    try {
      const data = await api.getCart(code || undefined);
      setCart(data);
      return data;
    } catch {
      return null;
    }
  }, [isAuthenticated, appliedCoupon]);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      setWishlistIds(new Set());
      return [];
    }
    try {
      const list = await api.getWishlist();
      setWishlist(list);
      setWishlistIds(new Set(list.map((p) => p.id)));
      return list;
    } catch {
      return [];
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
    refreshWishlist();
  }, [isAuthenticated, refreshCart, refreshWishlist]);

  const addToBag = useCallback(async (productId, selectedSize, quantity = 1) => {
    if (!isAuthenticated) {
      openAuthModal('login');
      notify('Please sign in to add items to your bag.', 'info');
      return false;
    }
    try {
      const updated = await api.addToCart(productId, selectedSize, quantity);
      setCart(updated);
      notify('Added to bag!', 'success');
      return true;
    } catch (err) {
      notify(err.message, 'error');
      return false;
    }
  }, [isAuthenticated, openAuthModal, notify]);

  const toggleWishlist = useCallback(async (productId) => {
    if (!isAuthenticated) {
      openAuthModal('login');
      notify('Please sign in to save items to your wishlist.', 'info');
      return false;
    }
    try {
      const res = await api.toggleWishlist(productId);
      await refreshWishlist();
      notify(res.wishlisted ? 'Saved to wishlist!' : 'Removed from wishlist.', 'success');
      return res.wishlisted;
    } catch (err) {
      notify(err.message, 'error');
      return false;
    }
  }, [isAuthenticated, openAuthModal, refreshWishlist, notify]);

  const moveWishlistToBag = useCallback(async (productId, selectedSize) => {
    try {
      const updated = await api.moveToBag(productId, selectedSize);
      setCart(updated);
      await refreshWishlist();
      notify('Moved to bag!', 'success');
      return true;
    } catch (err) {
      notify(err.message, 'error');
      return false;
    }
  }, [refreshWishlist, notify]);

  return (
    <ShopContext.Provider
      value={{
        cart,
        setCart,
        bagCount: cart?.totalItems || 0,
        wishlist,
        wishlistIds,
        wishlistCount: wishlist.length,
        appliedCoupon,
        setAppliedCoupon,
        refreshCart,
        refreshWishlist,
        addToBag,
        toggleWishlist,
        moveWishlistToBag,
        toasts,
        notify,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
