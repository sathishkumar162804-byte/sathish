import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';
import { formatINR } from '../api/client.js';

function formatCount(n) {
  if (!n) return '0';
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist, addToBag } = useShop();
  const wishlisted = wishlistIds.has(product.id);
  const sizes = product.availableSizes || ['M'];

  const badgeClass =
    product.badge === 'HOT DEAL'
      ? 'product-badge hot'
      : product.badge === 'FESTIVE'
      ? 'product-badge festive'
      : 'product-badge';

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link to={`/product/${product.id}`}>
          <img src={product.imageUrl} alt={`${product.brand} ${product.title}`} loading="lazy" />
        </Link>

        {product.badge && <span className={badgeClass}>{product.badge}</span>}

        <button
          type="button"
          className={`card-wish-btn ${wishlisted ? 'active' : ''}`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
        >
          <Heart size={17} fill={wishlisted ? '#ff3f6c' : 'none'} />
        </button>

        {Number(product.rating) > 0 && (
          <div className="rating-pill">
            <span>{Number(product.rating).toFixed(1)}</span>
            <Star size={11} className="star" fill="#14958f" stroke="#14958f" />
            <span className="sep">|</span>
            <span>{formatCount(product.ratingCount)}</span>
          </div>
        )}

        <div className="card-hover-bar">
          <div className="quick-sizes">
            {sizes.slice(0, 5).map((s) => (
              <span key={s} className="quick-size-chip">
                {s}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm btn-full"
            onClick={(e) => {
              e.preventDefault();
              addToBag(product.id, sizes[0], 1);
            }}
          >
            <ShoppingBag size={13} /> ADD TO BAG
          </button>
        </div>
      </div>

      <Link to={`/product/${product.id}`} className="product-card-info">
        <h3 className="product-brand">{product.brand}</h3>
        <p className="product-title">{product.title}</p>
        <div className="product-price-row">
          <span className="price-now">{formatINR(product.price)}</span>
          {product.discountPercent > 0 && (
            <>
              <span className="price-mrp">{formatINR(product.mrp)}</span>
              <span className="price-off">({product.discountPercent}% OFF)</span>
            </>
          )}
        </div>
      </Link>
    </article>
  );
}
