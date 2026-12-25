import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Truck,
  RotateCcw,
  ShieldCheck,
  Banknote,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';

const HERO_SLIDES = [
  {
    kicker: 'NEW SEASON EDIT',
    title: 'Everyday Icons. Elevated Tailoring.',
    subtitle: 'Min 40% off on utility outerwear, pure linen shirts & crisp transitional coats.',
    image: '/images/hero-modern.jpg',
    primaryCta: { label: 'SHOP MEN', to: '/products?gender=MEN' },
    secondaryCta: { label: 'SHOP WOMEN', to: '/products?gender=WOMEN' },
  },
  {
    kicker: 'FESTIVE HERITAGE COLLECTION',
    title: 'Handcrafted Silks & Zari Weaves',
    subtitle: 'Timeless Anarkalis, embroidered kurtas & ceremonial sarees curated for celebrations.',
    image: '/images/hero-festive.jpg',
    primaryCta: { label: 'EXPLORE ETHNIC', to: '/products?category=kurtas' },
    secondaryCta: { label: 'FESTIVE SAREES', to: '/products?category=sarees' },
  },
];

const BRAND_SPOTLIGHTS = [
  { brand: 'Roadster', offer: '40–60% OFF', image: '/images/men-denim-jacket.jpg' },
  { brand: 'MANGO', offer: 'MIN 40% OFF', image: '/images/women-floral-dress.jpg' },
  { brand: 'Libas', offer: 'UP TO 55% OFF', image: '/images/women-emerald-anarkali.jpg' },
  { brand: 'Rare Rabbit', offer: 'MIN 35% OFF', image: '/images/men-linen-shirt.jpg' },
  { brand: 'Puma', offer: 'UP TO 50% OFF', image: '/images/prod-sneakers.svg' },
  { brand: 'Fossil', offer: 'FLAT 40% OFF', image: '/images/prod-watch.svg' },
];

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [categories, setCategories] = useState([]);
  const [deals, setDeals] = useState([]);
  const [trending, setTrending] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    setLoading(true);
    setApiError('');
    try {
      const [cats, dealRes, trendRes, coupRes] = await Promise.all([
        api.getCategories(),
        api.getProducts({ dealOfDay: true, sort: 'discount', pageSize: 8 }),
        api.getProducts({ trending: true, sort: 'rating', pageSize: 10 }),
        api.getCoupons(),
      ]);
      setCategories(cats || []);
      setDeals(dealRes?.items || []);
      setTrending(trendRes?.items || []);
      setCoupons(coupRes?.coupons || []);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const slide = HERO_SLIDES[slideIdx];

  return (
    <div>
      {/* Editorial Hero Carousel */}
      <section className="hero-section">
        <div className="hero-slide">
          <img src={slide.image} alt={slide.title} />
          <div className="hero-scrim" />
          <div className="hero-content">
            <span className="hero-kicker">{slide.kicker}</span>
            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-sub">{slide.subtitle}</p>
            <div className="hero-ctas">
              <Link to={slide.primaryCta.to} className="btn btn-primary">
                {slide.primaryCta.label}
              </Link>
              <Link to={slide.secondaryCta.to} className="btn btn-outline">
                {slide.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>

        <button
          className="hero-arrow prev"
          aria-label="Previous slide"
          onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          className="hero-arrow next"
          aria-label="Next slide"
          onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
        >
          <ChevronRight size={20} />
        </button>

        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              aria-label={`Slide ${i + 1}`}
              className={`hero-dot ${i === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(i)}
            />
          ))}
        </div>
      </section>

      {/* Perks Strip */}
      <div className="perks-strip">
        <div className="container perks-grid">
          <div className="perk-item">
            <Truck size={18} color="#ff3f6c" />
            <span><strong>Free Delivery</strong> above Rs. 799</span>
          </div>
          <div className="perk-item">
            <RotateCcw size={18} color="#ff3f6c" />
            <span><strong>14-Day Returns</strong> hassle free</span>
          </div>
          <div className="perk-item">
            <ShieldCheck size={18} color="#ff3f6c" />
            <span><strong>100% Authentic</strong> curated brands</span>
          </div>
          <div className="perk-item">
            <Banknote size={18} color="#ff3f6c" />
            <span><strong>Cash on Delivery</strong> available</span>
          </div>
        </div>
      </div>

      <div className="container">
        {apiError && (
          <div className="alert-info">
            <span>
              <strong>Backend not reachable:</strong> {apiError}
            </span>
            <button className="btn btn-sm btn-outline" onClick={loadData}>
              Retry
            </button>
          </div>
        )}

        {/* Active Coupons Bar */}
        {coupons.length > 0 && (
          <div className="offer-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Sparkles size={20} color="#ff3f6c" />
              <div>
                <strong style={{ fontSize: 15 }}>EXTRA SAVINGS WITH COUPONS</strong>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  Apply any code inside your Shopping Bag for instant discounts.
                </div>
              </div>
            </div>
            <div className="offer-chips">
              {coupons.map((c) => (
                <span key={c.code} className="coupon-pill" title={c.description}>
                  {c.code} · {c.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Shop by Category */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-heading">Shop by Category</h2>
            <Link to="/products" className="section-view-all">
              View All <ArrowRight size={15} />
            </Link>
          </div>
          <div className="category-grid">
            {(categories.length > 0
              ? categories.slice(0, 12)
              : [
                  { slug: 'jackets', name: 'Jackets & Coats', imageUrl: '/images/men-denim-jacket.jpg' },
                  { slug: 'shirts', name: 'Casual Shirts', imageUrl: '/images/men-linen-shirt.jpg' },
                  { slug: 'dresses', name: 'Dresses', imageUrl: '/images/women-floral-dress.jpg' },
                  { slug: 'kurtas', name: 'Kurtas & Sets', imageUrl: '/images/women-emerald-anarkali.jpg' },
                  { slug: 'sneakers', name: 'Sneakers', imageUrl: '/images/prod-sneakers.svg' },
                  { slug: 'watches', name: 'Watches', imageUrl: '/images/prod-watch.svg' },
                ]
            ).map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="category-tile"
              >
                <div className="category-tile-img">
                  <img src={cat.imageUrl} alt={cat.name} loading="lazy" />
                </div>
                <div className="category-tile-meta">
                  <p className="category-tile-name">{cat.name}</p>
                  <span className="category-tile-cta">Shop Now</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Deals of the Day */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-heading">Biggest Deals of the Day</h2>
            <Link to="/products?dealOfDay=true&sort=discount" className="section-view-all">
              Explore Deals <ArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {[...Array(4)].map((_, i) => (
                <div className="skeleton-card" key={i}>
                  <div className="skeleton-img" />
                  <div className="skeleton-line" style={{ width: '55%' }} />
                  <div className="skeleton-line" style={{ width: '85%' }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="product-grid">
              {deals.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* Medal Worthy Brands */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-heading">Medal Worthy Brands to Bag</h2>
            <Link to="/products" className="section-view-all">
              All Brands <ArrowRight size={15} />
            </Link>
          </div>
          <div className="category-grid">
            {BRAND_SPOTLIGHTS.map((b) => (
              <Link
                key={b.brand}
                to={`/products?brand=${encodeURIComponent(b.brand)}`}
                className="category-tile"
              >
                <div className="category-tile-img">
                  <img src={b.image} alt={b.brand} loading="lazy" />
                </div>
                <div className="category-tile-meta">
                  <p className="category-tile-name">{b.brand}</p>
                  <span className="category-tile-cta">{b.offer}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Trending Now */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-heading">Trending Now</h2>
            <Link to="/products?trending=true" className="section-view-all">
              See All Trending <ArrowRight size={15} />
            </Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {[...Array(5)].map((_, i) => (
                <div className="skeleton-card" key={i}>
                  <div className="skeleton-img" />
                  <div className="skeleton-line" style={{ width: '55%' }} />
                  <div className="skeleton-line" style={{ width: '85%' }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="product-grid">
              {trending.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
