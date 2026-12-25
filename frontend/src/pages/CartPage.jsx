import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Tag, X, Truck, ShieldCheck } from 'lucide-react';
import { api, formatINR } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();
  const {
    cart,
    setCart,
    appliedCoupon,
    setAppliedCoupon,
    refreshCart,
    notify,
  } = useShop();

  const [couponInput, setCouponInput] = useState(appliedCoupon || '');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (isAuthenticated) refreshCart(appliedCoupon);
    api.getCoupons().then((res) => setAvailableCoupons(res?.coupons || [])).catch(() => {});
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isAuthenticated) {
    return (
      <div className="empty-state">
        <ShoppingBag size={46} color="#ff3f6c" strokeWidth={1.5} />
        <h2>Sign in to view your Bag</h2>
        <p>Items saved in your shopping bag are synced to your MySQL account.</p>
        <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
          Login / Signup
        </button>
      </div>
    );
  }

  const items = cart?.items || [];

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <ShoppingBag size={46} color="#94969f" strokeWidth={1.5} />
        <h2>Hey, it feels so light!</h2>
        <p>There is nothing in your bag. Let&apos;s add some great styles.</p>
        <Link to="/products" className="btn btn-pink-outline">
          Add Items from Catalog
        </Link>
      </div>
    );
  }

  const handleUpdate = async (itemId, updates) => {
    setBusyId(itemId);
    try {
      await api.updateCartItem(itemId, updates);
      await refreshCart(appliedCoupon);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId) => {
    setBusyId(itemId);
    try {
      await api.removeCartItem(itemId);
      await refreshCart(appliedCoupon);
      notify('Item removed from bag.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleApplyCoupon = async (code) => {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return;
    try {
      const updated = await api.applyCoupon(clean);
      setCart(updated);
      if (updated.couponCode) {
        setAppliedCoupon(updated.couponCode);
        setCouponInput(updated.couponCode);
        notify(updated.couponMessage, 'success');
      } else {
        setAppliedCoupon('');
        notify(updated.couponMessage || 'Coupon not applicable.', 'error');
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleRemoveCoupon = async () => {
    setAppliedCoupon('');
    setCouponInput('');
    await refreshCart('');
  };

  const threshold = Number(cart.freeDeliveryThreshold || 799);
  const current = Number(cart.subtotalPrice || 0);
  const remaining = Math.max(0, threshold - current);
  const progress = Math.min(100, (current / threshold) * 100);

  return (
    <div className="two-col-flow">
      {/* Left: Bag Items */}
      <div>
        <div className="free-ship-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Truck size={17} color="#03a685" />
            {remaining > 0 ? (
              <span>
                Add <strong>{formatINR(remaining)}</strong> more to unlock{' '}
                <strong style={{ color: 'var(--green)' }}>FREE Delivery</strong>!
              </span>
            ) : (
              <span style={{ color: 'var(--green)', fontWeight: 700 }}>
                Yay! You have unlocked FREE Delivery on this order.
              </span>
            )}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <h1 style={{ fontSize: 18, margin: '0 0 14px' }}>
          Shopping Bag ({cart.totalItems} {cart.totalItems === 1 ? 'Item' : 'Items'})
        </h1>

        {items.map((item) => (
          <div key={item.id} className="bag-item" style={{ opacity: busyId === item.id ? 0.6 : 1 }}>
            <button
              type="button"
              className="bag-remove-btn"
              aria-label="Remove item"
              onClick={() => handleRemove(item.id)}
            >
              <X size={18} />
            </button>

            <Link to={`/product/${item.product.id}`} className="bag-item-img">
              <img src={item.product.imageUrl} alt={item.product.title} />
            </Link>

            <div className="bag-item-meta">
              <h3 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 800 }}>
                {item.product.brand}
              </h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>
                {item.product.title}
              </p>

              <div className="bag-item-controls">
                <label>
                  <select
                    className="mini-select"
                    value={item.selectedSize}
                    onChange={(e) => handleUpdate(item.id, { selectedSize: e.target.value })}
                  >
                    {item.product.availableSizes.map((sz) => (
                      <option key={sz} value={sz}>
                        Size: {sz}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <select
                    className="mini-select"
                    value={item.quantity}
                    onChange={(e) => handleUpdate(item.id, { quantity: Number(e.target.value) })}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((q) => (
                      <option key={q} value={q}>
                        Qty: {q}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="product-price-row">
                <span className="price-now">{formatINR(item.lineTotal)}</span>
                {item.product.discountPercent > 0 && (
                  <>
                    <span className="price-mrp">{formatINR(item.lineMrp)}</span>
                    <span className="price-off">({item.product.discountPercent}% OFF)</span>
                  </>
                )}
              </div>

              <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--ink-muted)' }}>
                <ShieldCheck size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                14 days return available
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Right: Coupon & Price Details */}
      <aside style={{ position: 'sticky', top: 'calc(var(--nav-h) + 20px)' }}>
        <div className="panel-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Tag size={16} color="#ff3f6c" />
            <strong style={{ fontSize: 13, letterSpacing: 0.5, textTransform: 'uppercase' }}>
              Apply Coupons
            </strong>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              style={{
                flex: 1,
                border: '1px solid var(--border-strong)',
                borderRadius: 4,
                padding: '9px 10px',
                fontSize: 13,
                fontWeight: 700,
              }}
            />
            <button
              type="button"
              className="btn btn-pink-outline btn-sm"
              onClick={() => handleApplyCoupon(couponInput)}
            >
              Apply
            </button>
          </div>

          {cart.couponCode && (
            <div
              style={{
                marginTop: 10,
                fontSize: 12.5,
                color: 'var(--green)',
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>{cart.couponMessage}</span>
              <button
                type="button"
                onClick={handleRemoveCoupon}
                style={{ border: 'none', background: 'none', color: '#c93b4b', fontWeight: 700 }}
              >
                Remove
              </button>
            </div>
          )}

          {availableCoupons.length > 0 && (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {availableCoupons.map((c) => (
                <div
                  key={c.code}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                    padding: '6px 8px',
                    background: 'var(--surface-alt)',
                    borderRadius: 4,
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--pink)' }}>{c.code}</strong> · {c.title}
                    <div style={{ color: 'var(--ink-muted)' }}>{c.description}</div>
                  </div>
                  <button
                    type="button"
                    className="filter-clear-btn"
                    onClick={() => handleApplyCoupon(c.code)}
                  >
                    Tap
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel-card">
          <h3 style={{ margin: '0 0 14px', fontSize: 12.5, fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            Price Details ({cart.totalItems} {cart.totalItems === 1 ? 'Item' : 'Items'})
          </h3>

          <div className="summary-row">
            <span>Total MRP</span>
            <span>{formatINR(cart.subtotalMrp)}</span>
          </div>
          <div className="summary-row savings">
            <span>Discount on MRP</span>
            <span>- {formatINR(cart.bagDiscount)}</span>
          </div>
          {Number(cart.couponDiscount) > 0 && (
            <div className="summary-row savings">
              <span>Coupon Discount ({cart.couponCode})</span>
              <span>- {formatINR(cart.couponDiscount)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span style={{ color: Number(cart.deliveryFee) === 0 ? 'var(--green)' : undefined }}>
              {Number(cart.deliveryFee) === 0 ? 'FREE' : formatINR(cart.deliveryFee)}
            </span>
          </div>

          <div className="summary-row total">
            <span>Total Amount</span>
            <span>{formatINR(cart.totalAmount)}</span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-full"
            style={{ marginTop: 14 }}
            onClick={() => navigate('/checkout')}
          >
            PLACE ORDER
          </button>
        </div>
      </aside>
    </div>
  );
}
