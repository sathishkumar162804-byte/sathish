import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Plus, CreditCard, Smartphone, Landmark, Banknote, ShieldCheck } from 'lucide-react';
import { api, formatINR } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', icon: Smartphone },
  { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'NETBANKING', label: 'Net Banking', icon: Landmark },
  { id: 'COD', label: 'Cash on Delivery (Pay on Delivery)', icon: Banknote },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { cart, appliedCoupon, setAppliedCoupon, refreshCart, notify } = useShop();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [showAddForm, setShowAddForm] = useState(false);
  const [placing, setPlacing] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    pincode: '',
    addressLine: '',
    locality: '',
    city: '',
    state: '',
    addressType: 'HOME',
    isDefault: true,
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    refreshCart(appliedCoupon);
    api.getAddresses()
      .then((list) => {
        setAddresses(list || []);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setSelectedAddressId(def.id);
        else setShowAddForm(true);
      })
      .catch(() => {});
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isAuthenticated) {
    return (
      <div className="empty-state">
        <h2>Login to complete checkout</h2>
        <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
          Login / Signup
        </button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Your bag is empty</h2>
        <p>Add items before proceeding to checkout.</p>
        <Link to="/products" className="btn btn-primary">
          Shop Now
        </Link>
      </div>
    );
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const created = await api.createAddress(form);
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created.id);
      setShowAddForm(false);
      setForm({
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
      notify('Address saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      notify('Please select or add a delivery address.', 'error');
      return;
    }
    setPlacing(true);
    try {
      const order = await api.placeOrder({
        addressId: selectedAddressId,
        paymentMethod,
        couponCode: appliedCoupon || undefined,
      });
      setAppliedCoupon('');
      await refreshCart('');
      notify(`Order ${order.orderNumber} placed successfully!`, 'success');
      navigate('/orders');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="two-col-flow">
      <div>
        <div className="panel-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} color="#ff3f6c" /> 1. SELECT DELIVERY ADDRESS
            </h2>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowAddForm((v) => !v)}
            >
              <Plus size={14} /> Add New Address
            </button>
          </div>

          {addresses.map((a) => (
            <label
              key={a.id}
              style={{
                display: 'flex',
                gap: 12,
                padding: 14,
                borderRadius: 6,
                marginBottom: 10,
                cursor: 'pointer',
                border:
                  selectedAddressId === a.id
                    ? '1.5px solid var(--pink)'
                    : '1px solid var(--border)',
                background: selectedAddressId === a.id ? 'var(--pink-soft)' : '#fff',
              }}
            >
              <input
                type="radio"
                name="address"
                checked={selectedAddressId === a.id}
                onChange={() => setSelectedAddressId(a.id)}
                style={{ accentColor: 'var(--pink)', marginTop: 4 }}
              />
              <div style={{ fontSize: 13.5 }}>
                <strong>{a.fullName}</strong>{' '}
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 99,
                    border: '1px solid var(--green)',
                    color: 'var(--green)',
                    marginLeft: 6,
                  }}
                >
                  {a.addressType}
                </span>
                <div style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>
                  {a.addressLine}
                  {a.locality ? `, ${a.locality}` : ''}, {a.city}, {a.state} -{' '}
                  <strong>{a.pincode}</strong>
                </div>
                <div style={{ color: 'var(--ink-muted)', marginTop: 3 }}>Mobile: {a.phone}</div>
              </div>
            </label>
          ))}

          {showAddForm && (
            <form onSubmit={handleSaveAddress} style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <div className="form-row-2">
                <div className="form-field">
                  <label>Full Name</label>
                  <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Mobile Number</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label>Pincode</label>
                  <input required value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Locality</label>
                  <input value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
                </div>
              </div>
              <div className="form-field">
                <label>Address (House No, Building, Street)</label>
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
                Save &amp; Use Address
              </button>
            </form>
          )}
        </div>

        <div className="panel-card">
          <h2 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800 }}>
            2. CHOOSE PAYMENT METHOD
          </h2>
          <p style={{ margin: '-8px 0 14px', fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Simulated checkout for demo purposes — no real payment is charged.
          </p>
          {PAYMENT_METHODS.map((pm) => {
            const Icon = pm.icon;
            return (
              <label
                key={pm.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '13px 14px',
                  borderRadius: 6,
                  marginBottom: 9,
                  cursor: 'pointer',
                  border: paymentMethod === pm.id ? '1.5px solid var(--pink)' : '1px solid var(--border)',
                  background: paymentMethod === pm.id ? 'var(--pink-soft)' : '#fff',
                  fontWeight: 700,
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === pm.id}
                  onChange={() => setPaymentMethod(pm.id)}
                  style={{ accentColor: 'var(--pink)' }}
                />
                <Icon size={18} color="#282c3f" />
                <span>{pm.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <aside style={{ position: 'sticky', top: 'calc(var(--nav-h) + 20px)' }}>
        <div className="panel-card">
          <h3 style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 800, textTransform: 'uppercase' }}>
            Order Summary ({cart.totalItems} items)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14, maxHeight: 220, overflowY: 'auto' }}>
            {cart.items.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 12.5 }}>
                <img
                  src={item.product.imageUrl}
                  alt={item.product.title}
                  style={{ width: 42, height: 56, objectFit: 'cover', borderRadius: 3 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.product.brand}
                  </div>
                  <div style={{ color: 'var(--ink-muted)' }}>
                    Size {item.selectedSize} × {item.quantity}
                  </div>
                </div>
                <strong>{formatINR(item.lineTotal)}</strong>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Total MRP</span>
            <span>{formatINR(cart.subtotalMrp)}</span>
          </div>
          <div className="summary-row savings">
            <span>Bag Discount</span>
            <span>- {formatINR(cart.bagDiscount)}</span>
          </div>
          {Number(cart.couponDiscount) > 0 && (
            <div className="summary-row savings">
              <span>Coupon ({cart.couponCode})</span>
              <span>- {formatINR(cart.couponDiscount)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>{Number(cart.deliveryFee) === 0 ? 'FREE' : formatINR(cart.deliveryFee)}</span>
          </div>
          <div className="summary-row total">
            <span>Payable Amount</span>
            <span>{formatINR(cart.totalAmount)}</span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-full"
            style={{ marginTop: 14 }}
            disabled={placing}
            onClick={handlePlaceOrder}
          >
            {placing ? 'Placing Order...' : `CONFIRM ORDER · ${formatINR(cart.totalAmount)}`}
          </button>

          <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 12, color: 'var(--ink-muted)' }}>
            <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} color="#03a685" />
            Order persisted directly to MySQL database
          </p>
        </div>
      </aside>
    </div>
  );
}
