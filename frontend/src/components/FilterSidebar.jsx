import React from 'react';

const PRICE_RANGES = [
  { label: 'Under Rs. 999', min: '', max: '999' },
  { label: 'Rs. 1,000 to Rs. 2,000', min: '1000', max: '2000' },
  { label: 'Rs. 2,000 to Rs. 3,500', min: '2000', max: '3500' },
  { label: 'Above Rs. 3,500', min: '3500', max: '' },
];

const DISCOUNTS = [10, 20, 30, 40, 50];

const COLOR_DOTS = {
  Black: '#1f222a',
  White: '#f4f4f4',
  Indigo: '#3b557e',
  'Navy Blue': '#23334f',
  Blue: '#3e628e',
  'Sky Blue': '#8ab4d6',
  'Sage Green': '#7e947a',
  Olive: '#556b2f',
  Emerald: '#1d6b53',
  Teal: '#1c7a82',
  Charcoal: '#32363f',
  Crimson: '#9e1f32',
  Coral: '#ff6b6b',
  'Dusty Rose': '#d18e98',
  'Blush Pink': '#e7a8b0',
  Rose: '#cf5c78',
  Camel: '#c19a6b',
  Beige: '#dfcfb8',
  Ivory: '#f0e9dc',
  Brown: '#8b5a2b',
  Amber: '#c98c4b',
  Mustard: '#d9a441',
  Terracotta: '#c96a4b',
  Mint: '#7dc4b5',
  'Rose Gold': '#d49b8c',
};

export default function FilterSidebar({
  options,
  gender,
  category,
  selectedBrands,
  selectedColors,
  minPrice,
  maxPrice,
  minDiscount,
  minRating,
  onSetParam,
  onToggleMulti,
  onClearAll,
}) {
  const genders = ['ALL', 'MEN', 'WOMEN', 'KIDS', 'HOME', 'BEAUTY'];

  return (
    <aside className="filter-sidebar">
      <div className="filter-head">
        <h3>Filters</h3>
        <button type="button" className="filter-clear-btn" onClick={onClearAll}>
          Clear All
        </button>
      </div>

      {/* Department / Gender */}
      <div className="filter-group">
        <h4>Department</h4>
        {genders.map((g) => (
          <label className="filter-option" key={g}>
            <input
              type="radio"
              name="gender"
              checked={(gender || 'ALL').toUpperCase() === g}
              onChange={() => onSetParam({ gender: g === 'ALL' ? '' : g })}
            />
            <span>{g === 'ALL' ? 'All Departments' : g.charAt(0) + g.slice(1).toLowerCase()}</span>
          </label>
        ))}
      </div>

      {/* Category */}
      {options.categories?.length > 0 && (
        <div className="filter-group">
          <h4>Categories</h4>
          <label className="filter-option">
            <input
              type="radio"
              name="category"
              checked={!category}
              onChange={() => onSetParam({ category: '' })}
            />
            <span>All Categories</span>
          </label>
          {options.categories.map((cat) => (
            <label className="filter-option" key={cat}>
              <input
                type="radio"
                name="category"
                checked={category === cat}
                onChange={() => onSetParam({ category: cat })}
              />
              <span style={{ textTransform: 'capitalize' }}>{cat}</span>
            </label>
          ))}
        </div>
      )}

      {/* Brands */}
      {options.brands?.length > 0 && (
        <div className="filter-group">
          <h4>Brand</h4>
          <div style={{ maxHeight: 220, overflowY: 'auto' }}>
            {options.brands.map((b) => (
              <label className="filter-option" key={b}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b)}
                  onChange={() => onToggleMulti('brand', b)}
                />
                <span>{b}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price */}
      <div className="filter-group">
        <h4>Price</h4>
        {PRICE_RANGES.map((r) => {
          const active = String(minPrice || '') === r.min && String(maxPrice || '') === r.max;
          return (
            <label className="filter-option" key={r.label}>
              <input
                type="radio"
                name="priceRange"
                checked={active}
                onChange={() => onSetParam({ minPrice: r.min, maxPrice: r.max })}
              />
              <span>{r.label}</span>
            </label>
          );
        })}
      </div>

      {/* Color */}
      {options.colors?.length > 0 && (
        <div className="filter-group">
          <h4>Color</h4>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {options.colors.map((c) => (
              <label className="filter-option" key={c}>
                <input
                  type="checkbox"
                  checked={selectedColors.includes(c)}
                  onChange={() => onToggleMulti('color', c)}
                />
                <span
                  className="color-swatch"
                  style={{ background: COLOR_DOTS[c] || '#c7cad1' }}
                />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Discount */}
      <div className="filter-group">
        <h4>Discount Range</h4>
        {DISCOUNTS.map((d) => (
          <label className="filter-option" key={d}>
            <input
              type="radio"
              name="minDiscount"
              checked={String(minDiscount || '') === String(d)}
              onChange={() => onSetParam({ minDiscount: String(d) })}
            />
            <span>{d}% and above</span>
          </label>
        ))}
      </div>

      {/* Rating */}
      <div className="filter-group" style={{ borderBottom: 'none' }}>
        <h4>Customer Rating</h4>
        {[4.5, 4.0].map((r) => (
          <label className="filter-option" key={r}>
            <input
              type="radio"
              name="minRating"
              checked={String(minRating || '') === String(r)}
              onChange={() => onSetParam({ minRating: String(r) })}
            />
            <span>{r}★ &amp; above</span>
          </label>
        ))}
      </div>
    </aside>
  );
}
