import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Package,
  MapPin,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

const NAV_MENU = [
  {
    label: 'MEN',
    gender: 'MEN',
    accent: 'pink',
    color: '#ee5f73',
    columns: [
      {
        title: 'Topwear',
        links: [
          { label: 'T-Shirts', to: '/products?gender=MEN&category=tshirts' },
          { label: 'Casual Shirts', to: '/products?gender=MEN&category=shirts' },
          { label: 'Jackets & Overshirts', to: '/products?gender=MEN&category=jackets' },
          { label: 'Festive Kurtas', to: '/products?gender=MEN&category=kurtas' },
        ],
      },
      {
        title: 'Bottomwear',
        links: [
          { label: 'Slim & Tapered Jeans', to: '/products?gender=MEN&category=jeans' },
          { label: 'All Men Bottomwear', to: '/products?gender=MEN&category=jeans' },
        ],
      },
      {
        title: 'Footwear',
        links: [
          { label: 'Casual Sneakers', to: '/products?gender=MEN&category=sneakers' },
          { label: 'Running Shoes', to: '/products?gender=MEN&search=Running' },
        ],
      },
      {
        title: 'Accessories',
        links: [
          { label: 'Watches', to: '/products?gender=MEN&category=watches' },
          { label: 'Travel Backpacks', to: '/products?category=bags' },
        ],
      },
    ],
  },
  {
    label: 'WOMEN',
    gender: 'WOMEN',
    accent: 'rose',
    color: '#fb56c1',
    columns: [
      {
        title: 'Indian & Fusion Wear',
        links: [
          { label: 'Kurtas & Anarkali Sets', to: '/products?gender=WOMEN&category=kurtas' },
          { label: 'Festive Silk Sarees', to: '/products?gender=WOMEN&category=sarees' },
        ],
      },
      {
        title: 'Western Wear',
        links: [
          { label: 'Midi & Party Dresses', to: '/products?gender=WOMEN&category=dresses' },
          { label: 'Tops & Crop Tops', to: '/products?gender=WOMEN&category=tshirts' },
          { label: 'Coats & Outerwear', to: '/products?gender=WOMEN&category=jackets' },
          { label: 'Wide Leg Jeans', to: '/products?gender=WOMEN&category=jeans' },
        ],
      },
      {
        title: 'Footwear',
        links: [
          { label: 'Sneakers & Slip-Ons', to: '/products?gender=WOMEN&category=sneakers' },
        ],
      },
      {
        title: 'Bags & Watches',
        links: [
          { label: 'Structured Totes', to: '/products?gender=WOMEN&category=bags' },
          { label: 'Fashion Watches', to: '/products?gender=WOMEN&category=watches' },
        ],
      },
    ],
  },
  {
    label: 'KIDS',
    gender: 'KIDS',
    accent: 'orange',
    color: '#f26a10',
    columns: [
      {
        title: 'Apparel',
        links: [
          { label: 'Hoodies & Sets', to: '/products?gender=KIDS&category=kids' },
          { label: 'Playwear Combos', to: '/products?gender=KIDS' },
        ],
      },
      {
        title: 'Featured',
        links: [
          { label: 'Trending Kids', to: '/products?gender=KIDS&trending=true' },
          { label: 'Top Discounts', to: '/products?gender=KIDS&sort=discount' },
        ],
      },
      {
        title: 'Brands',
        links: [
          { label: 'H&M Kids', to: '/products?brand=H%26M%20Kids' },
          { label: 'Kook N Keech', to: '/products?brand=Kook%20N%20Keech' },
        ],
      },
      {
        title: 'More',
        links: [
          { label: 'Shop All Kids', to: '/products?gender=KIDS' },
        ],
      },
    ],
  },
  {
    label: 'HOME',
    gender: 'HOME',
    accent: 'amber',
    color: '#d49d0d',
    columns: [
      {
        title: 'Living & Decor',
        links: [
          { label: 'Cushion Cover Sets', to: '/products?gender=HOME&category=home' },
          { label: 'Ceramic Vases', to: '/products?gender=HOME&search=Vase' },
        ],
      },
      {
        title: 'Brands',
        links: [
          { label: 'Home Centre', to: '/products?brand=Home%20Centre' },
        ],
      },
      {
        title: 'Collections',
        links: [
          { label: 'Best Sellers', to: '/products?gender=HOME&sort=rating' },
          { label: 'Deals of the Day', to: '/products?dealOfDay=true' },
        ],
      },
      {
        title: 'Explore',
        links: [
          { label: 'All Home & Living', to: '/products?gender=HOME' },
        ],
      },
    ],
  },
  {
    label: 'BEAUTY',
    gender: 'BEAUTY',
    accent: 'teal',
    color: '#0db7af',
    columns: [
      {
        title: 'Skincare',
        links: [
          { label: 'Glow Serums', to: '/products?gender=BEAUTY&search=Serum' },
          { label: 'All Beauty', to: '/products?gender=BEAUTY' },
        ],
      },
      {
        title: 'Makeup',
        links: [
          { label: 'Lip & Cheek Tints', to: '/products?gender=BEAUTY&search=Tint' },
        ],
      },
      {
        title: 'Top Brands',
        links: [
          { label: 'Minimalist', to: '/products?brand=Minimalist' },
          { label: 'Forest Essentials', to: '/products?brand=Forest%20Essentials' },
        ],
      },
      {
        title: 'Edits',
        links: [
          { label: 'Top Rated Beauty', to: '/products?gender=BEAUTY&sort=rating' },
        ],
      },
    ],
  },
  {
    label: 'GENZ',
    gender: 'ALL',
    accent: 'pink-new',
    color: '#ff3f6c',
    isNew: true,
    columns: [
      {
        title: 'Trending Edits',
        links: [
          { label: 'Trending Now', to: '/products?trending=true' },
          { label: 'Deals of the Day', to: '/products?dealOfDay=true' },
          { label: 'Oversized Fits', to: '/products?search=Oversized' },
        ],
      },
      {
        title: 'Footwear',
        links: [
          { label: 'Clean Court Sneakers', to: '/products?category=sneakers' },
        ],
      },
      {
        title: 'Everyday',
        links: [
          { label: 'Denim Jackets', to: '/products?category=jackets' },
          { label: 'Crop Tops', to: '/products?search=Crop' },
        ],
      },
      {
        title: 'Shop',
        links: [
          { label: 'Newest Drops', to: '/products?sort=newest' },
          { label: 'Highest Discounts', to: '/products?sort=discount' },
        ],
      },
    ],
  },
];

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const { bagCount, wishlistCount } = useShop();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setActiveMenu(null);
    setMobileOpen(false);
  };

  return (
    <header className="navbar" onMouseLeave={() => setActiveMenu(null)}>
      <div className="navbar-inner">
        <button
          className="mobile-menu-btn"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link to="/" className="brand-logo" onClick={() => setActiveMenu(null)}>
          <svg width="36" height="28" viewBox="0 0 36 28" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="vg1" x1="0" y1="0" x2="20" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF3F6C" />
                <stop offset="100%" stopColor="#FF905A" />
              </linearGradient>
              <linearGradient id="vg2" x1="16" y1="0" x2="36" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F16565" />
                <stop offset="100%" stopColor="#C2185B" />
              </linearGradient>
            </defs>
            <path d="M2 3L11.5 25L18 13.5L11.2 3H2Z" fill="url(#vg1)" />
            <path d="M34 3L24.5 25L18 13.5L24.8 3H34Z" fill="url(#vg2)" />
            <path d="M18 13.5L11.5 25H18L24.5 25L18 13.5Z" fill="#FF3F6C" opacity="0.28" />
          </svg>
          <span className="brand-wordmark">VASTRA</span>
        </Link>

        <nav className="nav-links" aria-label="Primary categories">
          {NAV_MENU.map((item) => (
            <div
              key={item.label}
              className="nav-item"
              onMouseEnter={() => setActiveMenu(item)}
            >
              <Link
                to={item.gender === 'ALL' ? '/products?trending=true' : `/products?gender=${item.gender}`}
                className="nav-link"
                data-accent={item.accent}
                onClick={() => setActiveMenu(null)}
              >
                {item.label}
                {item.isNew && <span className="new-sup">NEW</span>}
              </Link>
            </div>
          ))}
        </nav>

        <form className="search-bar" onSubmit={handleSearch}>
          <Search size={17} color="#7e818c" />
          <input
            type="text"
            placeholder="Search for products, brands and more"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="nav-actions">
          <div
            className="profile-dropdown-wrap"
            onMouseEnter={() => setProfileOpen(true)}
            onMouseLeave={() => setProfileOpen(false)}
          >
            <button
              className="nav-action-btn"
              onClick={() => (isAuthenticated ? navigate('/profile') : openAuthModal('login'))}
            >
              <User size={20} strokeWidth={1.8} />
              <span className="lbl">{isAuthenticated ? user?.fullName?.split(' ')[0] : 'Profile'}</span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                {isAuthenticated ? (
                  <>
                    <p className="pd-title">Hello {user?.fullName?.split(' ')[0]}</p>
                    <p className="pd-sub">{user?.email}</p>
                    <div className="pd-divider" />
                    <Link className="pd-link" to="/orders" onClick={() => setProfileOpen(false)}>
                      <Package size={15} /> Orders
                    </Link>
                    <Link className="pd-link" to="/wishlist" onClick={() => setProfileOpen(false)}>
                      <Heart size={15} /> Wishlist ({wishlistCount})
                    </Link>
                    <Link className="pd-link" to="/profile" onClick={() => setProfileOpen(false)}>
                      <MapPin size={15} /> Saved Addresses
                    </Link>
                    <div className="pd-divider" />
                    <button
                      className="pd-link"
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        navigate('/');
                      }}
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <p className="pd-title">Welcome</p>
                    <p className="pd-sub">To access account and manage orders</p>
                    <button
                      className="btn btn-pink-outline btn-sm btn-full"
                      onClick={() => {
                        setProfileOpen(false);
                        openAuthModal('login');
                      }}
                    >
                      LOGIN / SIGNUP
                    </button>
                    <div className="pd-divider" />
                    <Link className="pd-link" to="/orders" onClick={() => setProfileOpen(false)}>
                      <Package size={15} /> Orders
                    </Link>
                    <Link className="pd-link" to="/wishlist" onClick={() => setProfileOpen(false)}>
                      <Heart size={15} /> Wishlist
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button className="nav-action-btn" onClick={() => navigate('/wishlist')}>
            <Heart size={20} strokeWidth={1.8} />
            {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            <span className="lbl">Wishlist</span>
          </button>

          <button className="nav-action-btn" onClick={() => navigate('/cart')}>
            <ShoppingBag size={20} strokeWidth={1.8} />
            {bagCount > 0 && <span className="nav-badge">{bagCount}</span>}
            <span className="lbl">Bag</span>
          </button>
        </div>
      </div>

      {activeMenu && (
        <div
          className="mega-menu"
          onMouseEnter={() => setActiveMenu(activeMenu)}
          onMouseLeave={() => setActiveMenu(null)}
        >
          {activeMenu.columns.map((col) => (
            <div className="mega-col" key={col.title}>
              <h4 style={{ color: activeMenu.color }}>{col.title}</h4>
              {col.links.map((ln) => (
                <Link key={ln.label} to={ln.to} onClick={() => setActiveMenu(null)}>
                  {ln.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}

      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            top: 'var(--nav-h)',
            left: 0,
            right: 0,
            background: '#fff',
            borderBottom: '1px solid var(--border)',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            boxShadow: '0 10px 24px rgba(0,0,0,0.08)',
          }}
        >
          {NAV_MENU.map((item) => (
            <Link
              key={item.label}
              to={item.gender === 'ALL' ? '/products?trending=true' : `/products?gender=${item.gender}`}
              style={{ fontWeight: 700, padding: '6px 0', borderBottom: '1px solid var(--surface)' }}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
