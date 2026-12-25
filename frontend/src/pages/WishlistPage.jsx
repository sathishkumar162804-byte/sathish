import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, X, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { formatINR } from '../api/client.js';

export default function WishlistPage() {
  const { isAuthenticated, openAuthModal } = useAuth();
  const { wishlist, toggleWishlist, moveWishlistToBag } = useShop();
  const [sizeModalProduct, setSizeModalProduct] = useState(null);
  const [pickedSize, setPickedSize] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="empty-state">
        <Heart size={46} color="#ff3f6c" strokeWidth={1.5} />
        <h2>Please Log In</h2>
        <p>Sign in to view and manage your saved wishlist items.</p>
        <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
          Login / Signup
        </button>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="empty-state">
        <Heart size={46} color="#94969f" strokeWidth={1.5} />
        <h2>Your wishlist is empty</h2>
        <p>Save your favorite styles to keep track of them and move to bag anytime.</p>
        <Link to="/products" className="btn btn-pink-outline">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const handleOpenMove = (p) => {
    setSizeModalProduct(p);
    setPickedSize(p.availableSizes?.[0] || 'M');
  };

  const confirmMove = async () => {
    if (!sizeModalProduct || !pickedSize) return;
    await moveWishlistToBag(sizeModalProduct.id, pickedSize);
    setSizeModalProduct(null);
  };

  return (
    <div className="container" style={{ padding: '28px 28px 64px' }}>
      <h1 style={{ fontSize: 20, margin: '0 0 22px' }}>
        My Wishlist <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>{wishlist.length} items</span>
      </h1>

      <div className="product-grid">
        {wishlist.map((p) => (
          <article key={p.id} className="product-card" style={{ border: '1px solid var(--border)' }}>
            <div className="product-card-media">
              <Link to={`/product/${p.id}`}>
                <img src={p.imageUrl} alt={p.title} />
              </Link>
              <button
                type="button"
                className="card-wish-btn"
                aria-label="Remove from wishlist"
                onClick={() => toggleWishlist(p.id)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="product-card-info" style={{ textAlign: 'center' }}>
              <h3 className="product-brand">{p.brand}</h3>
              <p className="product-title">{p.title}</p>
              <div className="product-price-row" style={{ justifyContent: 'center' }}>
                <span className="price-now">{formatINR(p.price)}</span>
                {p.discountPercent > 0 && (
                  <>
                    <span className="price-mrp">{formatINR(p.mrp)}</span>
                    <span className="price-off">({p.discountPercent}% OFF)</span>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              style={{
                border: 'none',
                borderTop: '1px solid var(--border)',
                background: '#fff',
                color: 'var(--pink)',
                fontWeight: 800,
                padding: '12px',
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
              onClick={() => handleOpenMove(p)}
            >
              <ShoppingBag size={14} /> MOVE TO BAG
            </button>
          </article>
        ))}
      </div>

      {sizeModalProduct && (
        <div className="modal-backdrop" onClick={() => setSizeModalProduct(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSizeModalProduct(null)}>
              <X size={20} />
            </button>
            <h3 style={{ margin: '0 0 6px' }}>Select Size</h3>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--ink-muted)' }}>
              {sizeModalProduct.brand} — {sizeModalProduct.title}
            </p>
            <div className="size-pills" style={{ marginBottom: 22 }}>
              {sizeModalProduct.availableSizes.map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`size-pill ${pickedSize === s ? 'selected' : ''}`}
                  onClick={() => setPickedSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <button className="btn btn-primary btn-full" onClick={confirmMove}>
              Done — Move to Bag
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
