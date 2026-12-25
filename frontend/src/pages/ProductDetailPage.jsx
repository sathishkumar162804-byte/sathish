import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  Tag,
  ShieldCheck,
  Ruler,
  ArrowRight,
} from 'lucide-react';
import { api, formatINR } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import SizeChartModal from '../components/SizeChartModal.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { wishlistIds, toggleWishlist, addToBag, notify } = useShop();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [etaMsg, setEtaMsg] = useState('');
  const [addedToBag, setAddedToBag] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [postingReview, setPostingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    setError('');
    setAddedToBag(false);
    setSelectedSize('');
    setSizeError('');

    Promise.all([
      api.getProduct(id),
      api.getSimilarProducts(id).catch(() => []),
      api.getReviews(id).catch(() => []),
      api.getCoupons().catch(() => ({ coupons: [] })),
    ])
      .then(([prod, sim, rev, coup]) => {
        setProduct(prod);
        setSimilar(sim || []);
        setReviews(rev || []);
        setCoupons(coup?.coupons || []);
        if (prod.availableSizes?.length === 1) {
          setSelectedSize(prod.availableSizes[0]);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 28px' }}>
        <div className="pdp-layout">
          <div className="skeleton-img" style={{ minHeight: 520, borderRadius: 6 }} />
          <div>
            <div className="skeleton-line" style={{ width: '40%', height: 24 }} />
            <div className="skeleton-line" style={{ width: '75%', height: 18 }} />
            <div className="skeleton-line" style={{ width: '35%', height: 32, marginTop: 24 }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="empty-state">
        <h2>Product unavailable</h2>
        <p>{error || 'We could not find the item you requested.'}</p>
        <Link to="/products" className="btn btn-primary">
          Browse Catalog
        </Link>
      </div>
    );
  }

  const wishlisted = wishlistIds.has(product.id);
  const gallery = product.galleryUrls?.length ? product.galleryUrls : [product.imageUrl];

  const handleAddToBag = async () => {
    if (!selectedSize) {
      setSizeError('Please select a size first.');
      return;
    }
    setSizeError('');
    const ok = await addToBag(product.id, selectedSize, 1);
    if (ok) setAddedToBag(true);
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setEtaMsg('Enter a valid 6-digit pincode.');
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() + 4);
    setEtaMsg(`Get it by ${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · Pay on delivery available.`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setPostingReview(true);
    try {
      const created = await api.addReview(product.id, { rating: reviewRating, comment: reviewComment });
      setReviews((prev) => [created, ...prev]);
      setReviewComment('');
      const refreshed = await api.getProduct(product.id);
      setProduct(refreshed);
      notify('Thank you for your review!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPostingReview(false);
    }
  };

  return (
    <div className="container">
      <div className="breadcrumbs">
        <Link to="/">Home</Link> /{' '}
        <Link to={`/products?gender=${product.gender}`}>{product.gender}</Link> /{' '}
        <Link to={`/products?category=${product.categorySlug}`} style={{ textTransform: 'capitalize' }}>
          {product.categorySlug}
        </Link>{' '}
        / <strong>{product.brand}</strong>
      </div>

      <div className="pdp-layout">
        {/* Image Grid */}
        <div className={`pdp-gallery ${gallery.length === 1 ? 'single' : ''}`}>
          {gallery.map((url, idx) => (
            <div className="pdp-img-tile" key={idx}>
              <img src={url} alt={`${product.title} view ${idx + 1}`} />
            </div>
          ))}
        </div>

        {/* Sticky Details */}
        <div className="pdp-info">
          <h1 className="pdp-brand">{product.brand}</h1>
          <p className="pdp-title">{product.title}</p>

          <div className="pdp-rating-box">
            <span>{Number(product.rating).toFixed(1)}</span>
            <Star size={15} fill="#14958f" stroke="#14958f" />
            <span style={{ color: 'var(--border-strong)' }}>|</span>
            <span style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}>
              {Number(product.ratingCount).toLocaleString('en-IN')} Ratings
            </span>
          </div>

          <div className="pdp-price-block">
            <div className="pdp-price-row">
              <span className="pdp-price-now">{formatINR(product.price)}</span>
              {product.discountPercent > 0 && (
                <>
                  <span className="pdp-price-mrp">MRP {formatINR(product.mrp)}</span>
                  <span className="pdp-price-off">({product.discountPercent}% OFF)</span>
                </>
              )}
            </div>
            <p className="tax-note">inclusive of all taxes</p>
          </div>

          {/* Color Display */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase' }}>Color:</span>
            <span
              className="color-swatch"
              style={{ width: 18, height: 18, background: product.colorHex || '#ddd' }}
            />
            <span style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>{product.color}</span>
          </div>

          {/* Size Selector */}
          <div className="size-section">
            <div className="size-header">
              <h3>Select Size</h3>
              <button
                type="button"
                className="size-chart-link"
                onClick={() => setSizeChartOpen(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Ruler size={14} /> Size Chart
              </button>
            </div>
            <div className="size-pills">
              {product.availableSizes.map((sz) => (
                <button
                  type="button"
                  key={sz}
                  className={`size-pill ${selectedSize === sz ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedSize(sz);
                    setSizeError('');
                    setAddedToBag(false);
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
            {sizeError && (
              <p style={{ color: '#c93b4b', fontSize: 13, fontWeight: 700, margin: '8px 0 0' }}>
                {sizeError}
              </p>
            )}
          </div>

          {/* Primary Actions */}
          <div className="pdp-actions">
            {addedToBag ? (
              <button type="button" className="btn btn-dark" onClick={() => navigate('/cart')}>
                GO TO BAG <ArrowRight size={17} />
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleAddToBag}>
                <ShoppingBag size={18} /> ADD TO BAG
              </button>
            )}
            <button
              type="button"
              className={`btn ${wishlisted ? 'btn-pink-outline' : 'btn-outline'}`}
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart size={18} fill={wishlisted ? '#ff3f6c' : 'none'} />
              {wishlisted ? 'WISHLISTED' : 'WISHLIST'}
            </button>
          </div>

          <div className="pdp-divider" />

          {/* Delivery Options */}
          <div>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              DELIVERY OPTIONS <Truck size={17} />
            </h3>
            <form className="pincode-form" onSubmit={handlePincodeCheck}>
              <input
                type="text"
                maxLength={6}
                placeholder="Enter pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
              />
              <button type="submit">Check</button>
            </form>
            {etaMsg ? (
              <p style={{ margin: '4px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>
                {etaMsg}
              </p>
            ) : (
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                Please enter PIN code to check delivery time &amp; Pay on Delivery availability.
              </p>
            )}
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={16} color="#03a685" />
              <span>100% Original Products · Easy 14 days returns and exchanges</span>
            </div>
          </div>

          {/* Best Offers */}
          {coupons.length > 0 && (
            <>
              <div className="pdp-divider" />
              <div>
                <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  BEST OFFERS <Tag size={16} />
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-secondary)', fontSize: 13.5, lineHeight: 1.7 }}>
                  {coupons.slice(0, 3).map((c) => (
                    <li key={c.code}>
                      <strong>{c.title}</strong> — {c.description} (Use code{' '}
                      <strong style={{ color: 'var(--pink)' }}>{c.code}</strong>)
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <div className="pdp-divider" />

          {/* Product Details */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 800 }}>PRODUCT DETAILS</h3>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
              {product.description}
            </p>
            <div className="spec-grid">
              <div className="spec-cell">
                <div className="spec-label">Fabric / Material</div>
                <div className="spec-val">{product.fabric || 'Premium Blend'}</div>
              </div>
              <div className="spec-cell">
                <div className="spec-label">Fit / Dimensions</div>
                <div className="spec-val">{product.fit || 'Regular Fit'}</div>
              </div>
              <div className="spec-cell">
                <div className="spec-label">Care Instructions</div>
                <div className="spec-val">{product.careInstructions || 'Refer label'}</div>
              </div>
              <div className="spec-cell">
                <div className="spec-label">Availability</div>
                <div className="spec-val" style={{ color: product.stock > 0 ? 'var(--green)' : '#c93b4b' }}>
                  {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
                </div>
              </div>
            </div>
          </div>

          <div className="pdp-divider" />

          {/* Customer Reviews */}
          <div>
            <h3 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 800 }}>
              CUSTOMER REVIEWS ({reviews.length})
            </h3>

            <form onSubmit={handleReviewSubmit} className="panel-card" style={{ background: 'var(--surface-alt)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, textTransform: 'uppercase' }}>Your Rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setReviewRating(n)}
                    style={{ background: 'none', border: 'none', padding: 2 }}
                  >
                    <Star
                      size={18}
                      fill={n <= reviewRating ? '#14958f' : 'none'}
                      stroke={n <= reviewRating ? '#14958f' : '#94969f'}
                    />
                  </button>
                ))}
              </div>
              <div className="form-field" style={{ marginBottom: 10 }}>
                <textarea
                  rows={2}
                  required
                  placeholder="Share your experience with fabric, fit & quality..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-dark btn-sm" disabled={postingReview}>
                {postingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>

            {reviews.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
                Be the first to review this product.
              </p>
            ) : (
              reviews.map((r) => (
                <div className="review-card" key={r.id}>
                  <div className="review-top">
                    <span className="review-rating-tag">{r.rating} ★</span>
                    <strong style={{ fontSize: 13.5 }}>{r.reviewerName}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)', marginLeft: 'auto' }}>
                      {new Date(r.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section className="section-block" style={{ borderTop: '1px solid var(--border)', paddingBottom: 40 }}>
          <div className="section-header">
            <h2 className="section-heading">Similar Products</h2>
          </div>
          <div className="product-grid">
            {similar.slice(0, 5).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <SizeChartModal open={sizeChartOpen} onClose={() => setSizeChartOpen(false)} />
    </div>
  );
}
