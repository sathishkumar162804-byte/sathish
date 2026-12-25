import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { X, SlidersHorizontal } from 'lucide-react';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import FilterSidebar from '../components/FilterSidebar.jsx';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [options, setOptions] = useState({ brands: [], colors: [], categories: [] });
  const [products, setProducts] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const gender = searchParams.get('gender') || '';
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const selectedBrands = searchParams.getAll('brand');
  const selectedColors = searchParams.getAll('color');
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minDiscount = searchParams.get('minDiscount') || '';
  const minRating = searchParams.get('minRating') || '';
  const trending = searchParams.get('trending') || '';
  const dealOfDay = searchParams.get('dealOfDay') || '';
  const sort = searchParams.get('sort') || 'recommended';

  useEffect(() => {
    api.getFilterOptions()
      .then((res) => setOptions(res))
      .catch(() => {});
  }, []);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getProducts({
        gender,
        category,
        brand: selectedBrands,
        color: selectedColors,
        minPrice,
        maxPrice,
        minDiscount,
        minRating,
        search,
        trending: trending === 'true' ? true : undefined,
        dealOfDay: dealOfDay === 'true' ? true : undefined,
        sort,
        pageSize: 48,
      });
      setProducts(res.items || []);
      setTotalElements(res.totalElements || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchCatalog();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchCatalog]);

  const setParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next);
  };

  const toggleMulti = (key, value) => {
    const next = new URLSearchParams(searchParams);
    const existing = next.getAll(key);
    next.delete(key);
    if (existing.includes(value)) {
      existing.filter((x) => x !== value).forEach((x) => next.append(key, x));
    } else {
      [...existing, value].forEach((x) => next.append(key, x));
    }
    setSearchParams(next);
  };

  const clearAll = () => setSearchParams(new URLSearchParams());

  const pageTitle = search
    ? `Search results for "${search}"`
    : dealOfDay === 'true'
    ? 'Deals of the Day'
    : trending === 'true'
    ? 'Trending Fashion'
    : category
    ? `${gender ? `${gender} ` : ''}${category}`
    : gender
    ? `${gender} Fashion & Lifestyle`
    : 'All Fashion & Lifestyle';

  const chips = [];
  if (gender) chips.push({ label: gender, clear: () => setParam({ gender: '' }) });
  if (category) chips.push({ label: category, clear: () => setParam({ category: '' }) });
  if (search) chips.push({ label: `"${search}"`, clear: () => setParam({ search: '' }) });
  if (trending === 'true') chips.push({ label: 'Trending', clear: () => setParam({ trending: '' }) });
  if (dealOfDay === 'true') chips.push({ label: 'Deal of the Day', clear: () => setParam({ dealOfDay: '' }) });
  selectedBrands.forEach((b) => chips.push({ label: b, clear: () => toggleMulti('brand', b) }));
  selectedColors.forEach((c) => chips.push({ label: c, clear: () => toggleMulti('color', c) }));
  if (minPrice || maxPrice) {
    chips.push({
      label: `Rs. ${minPrice || 0} – ${maxPrice || 'Any'}`,
      clear: () => setParam({ minPrice: '', maxPrice: '' }),
    });
  }
  if (minDiscount) chips.push({ label: `${minDiscount}%+ OFF`, clear: () => setParam({ minDiscount: '' }) });
  if (minRating) chips.push({ label: `${minRating}★ & above`, clear: () => setParam({ minRating: '' }) });

  return (
    <div className="container">
      <div className="breadcrumbs">
        <Link to="/">Home</Link> / <strong>{pageTitle}</strong>
      </div>

      <div className="catalog-head">
        <div className="catalog-title-row">
          <h1>{pageTitle}</h1>
          <span className="catalog-count">— {totalElements} items</span>
        </div>

        <label className="sort-select-wrap">
          <SlidersHorizontal size={15} color="#7e818c" />
          <span>Sort by:</span>
          <select value={sort} onChange={(e) => setParam({ sort: e.target.value })}>
            <option value="recommended">Recommended</option>
            <option value="newest">What&apos;s New</option>
            <option value="rating">Customer Rating</option>
            <option value="discount">Better Discount</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </label>
      </div>

      <div className="catalog-layout">
        <FilterSidebar
          options={options}
          gender={gender}
          category={category}
          selectedBrands={selectedBrands}
          selectedColors={selectedColors}
          minPrice={minPrice}
          maxPrice={maxPrice}
          minDiscount={minDiscount}
          minRating={minRating}
          onSetParam={setParam}
          onToggleMulti={toggleMulti}
          onClearAll={clearAll}
        />

        <section className="catalog-results">
          {chips.length > 0 && (
            <div className="active-chips">
              {chips.map((ch, idx) => (
                <span key={idx} className="filter-chip">
                  {ch.label}
                  <button type="button" onClick={ch.clear} aria-label={`Remove ${ch.label}`}>
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {error && <div className="alert-error">{error}</div>}

          {loading ? (
            <div className="product-grid dense">
              {[...Array(8)].map((_, i) => (
                <div className="skeleton-card" key={i}>
                  <div className="skeleton-img" />
                  <div className="skeleton-line" style={{ width: '50%' }} />
                  <div className="skeleton-line" style={{ width: '80%' }} />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <h2>No matching styles found</h2>
              <p>Try removing some filters or searching for another brand or category.</p>
              <button className="btn btn-primary" onClick={clearAll}>
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="product-grid dense">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
