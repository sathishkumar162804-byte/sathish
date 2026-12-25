import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, MapPin, Trash2, Plus, LogOut, Package, Heart } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const { notify } = useShop();
  const [addresses, setAddresses] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    pincode: '',
    addressLine: '',
    locality: '',
    city: '',
    state: '',
    addressType: 'HOME',
    isDefault: false,
  });

  const loadAddresses = () => {
    if (!isAuthenticated) return;
    api.getAddresses().then((res) => setAddresses(res || [])).catch(() => {});
  };

  useEffect(() => {
    loadAddresses();
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isAuthenticated) {
    return (
      <div className="empty-state">
        <User size={46} color="#ff3f6c" strokeWidth={1.5} />
        <h2>Sign in to view your Profile</h2>
        <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
          Login / Signup
        </button>
      </div>
    );
  }

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.createAddress(form);
      setShowAdd(false);
      setForm({
        fullName: '', phone: '', pincode: '', addressLine: '',
        locality: '', city: '', state: '', addressType: 'HOME', isDefault: false,
      });
      loadAddresses();
      notify('Address added!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteAddress(id);
      loadAddresses();
      notify('Address removed.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '28px 24px 64px' }}>
      <div className="panel-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: 'var(--pink-soft)',
              color: 'var(--pink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            {user?.fullName?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20 }}>{user?.fullName}</h1>
            <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{user?.email}</div>
            {user?.phone && <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{user.phone}</div>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn btn-outline btn-sm">
            <Package size={14} /> Orders
          </Link>
          <Link to="/wishlist" className="btn btn-outline btn-sm">
            <Heart size={14} /> Wishlist
          </Link>
          <button
            className="btn btn-pink-outline btn-sm"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={18} color="#ff3f6c" /> SAVED ADDRESSES ({addresses.length})
          </h2>
          <button className="btn btn-outline btn-sm" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={14} /> Add Address
          </button>
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} style={{ marginBottom: 18, paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
            <div className="form-row-2">
              <div className="form-field">
                <label>Full Name</label>
                <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-row-2">
              <div className="form-field">
                <label>Pincode</label>
                <input required value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Type</label>
                <select value={form.addressType} onChange={(e) => setForm({ ...form, addressType: e.target.value })}>
                  <option value="HOME">Home</option>
                  <option value="WORK">Work</option>
                </select>
              </div>
            </div>
            <div className="form-field">
              <label>Address Line</label>
              <input required value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} />
            </div>
            <div className="form-row-2">
              <div className="form-field">
                <label>City</label>
                <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className="form-field">
                <label>State</label>
                <input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-dark btn-sm">
              Save Address
            </button>
          </form>
        )}

        {addresses.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>No saved addresses yet.</p>
        ) : (
          addresses.map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                padding: '12px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ fontSize: 13.5 }}>
                <strong>{a.fullName}</strong>{' '}
                <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 800, marginLeft: 6 }}>
                  {a.addressType} {a.isDefault ? '· DEFAULT' : ''}
                </span>
                <div style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>
                  {a.addressLine}
                  {a.locality ? `, ${a.locality}` : ''}, {a.city}, {a.state} - {a.pincode}
                </div>
                <div style={{ color: 'var(--ink-muted)', marginTop: 2 }}>Mobile: {a.phone}</div>
              </div>
              <button
                type="button"
                aria-label="Delete address"
                onClick={() => handleDelete(a.id)}
                style={{ border: 'none', background: 'none', color: 'var(--ink-muted)' }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
