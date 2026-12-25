import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, XCircle } from 'lucide-react';
import { api, formatINR } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function OrdersPage() {
  const { isAuthenticated, openAuthModal } = useAuth();
  const { notify } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    if (!isAuthenticated) return;
    setLoading(true);
    api.getOrders()
      .then((res) => setOrders(res || []))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async (orderId) => {
    try {
      await api.cancelOrder(orderId);
      notify('Order cancelled.', 'info');
      loadOrders();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="empty-state">
        <Package size={46} color="#ff3f6c" strokeWidth={1.5} />
        <h2>Sign in to view your Orders</h2>
        <p>Track deliveries, view order invoices, or cancel eligible orders.</p>
        <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
          Login / Signup
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 940, margin: '0 auto', padding: '28px 24px 64px' }}>
      <h1 style={{ fontSize: 22, margin: '0 0 20px' }}>My Orders</h1>

      {loading ? (
        <div className="panel-card">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <Package size={46} color="#94969f" strokeWidth={1.5} />
          <h2>No orders yet</h2>
          <p>When you place an order, it will appear here with live tracking status.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        orders.map((order) => {
          const cancelled = order.status === 'CANCELLED';
          return (
            <div key={order.id} className="panel-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                  flexWrap: 'wrap',
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>
                    Order #{order.orderNumber}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    Placed on{' '}
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    · {order.paymentMethod} ({order.paymentStatus})
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{formatINR(order.totalAmount)}</div>
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: 4,
                      padding: '2px 10px',
                      borderRadius: 99,
                      fontSize: 11,
                      fontWeight: 800,
                      background: cancelled ? '#fff0f2' : '#eafaf6',
                      color: cancelled ? '#c93b4b' : 'var(--green)',
                    }}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Status Timeline */}
              {cancelled ? (
                <div className="order-steps">
                  <span className="order-step cancelled">
                    <XCircle size={15} /> Order Cancelled
                  </span>
                </div>
              ) : (
                <div className="order-steps">
                  <span className="order-step done">
                    <CheckCircle2 size={15} /> Confirmed
                  </span>
                  <span className="step-line done" />
                  <span className={`order-step ${['SHIPPED', 'DELIVERED'].includes(order.status) ? 'done' : ''}`}>
                    Shipped
                  </span>
                  <span className={`step-line ${order.status === 'DELIVERED' ? 'done' : ''}`} />
                  <span className={`order-step ${order.status === 'DELIVERED' ? 'done' : ''}`}>
                    ETA: {order.estimatedDelivery}
                  </span>
                </div>
              )}

              {/* Items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {order.items.map((item) => (
                  <div key={item.id} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      style={{ width: 64, height: 84, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--border)' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: 14 }}>{item.brand}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{item.title}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 3 }}>
                        Size: {item.selectedSize} · Qty: {item.quantity} · {formatINR(item.unitPrice)} each
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  fontSize: 12.5,
                  color: 'var(--ink-secondary)',
                }}
              >
                <span>
                  Deliver to: <strong>{order.shippingName}</strong>, {order.shippingAddress}
                </span>
                {!cancelled && order.status !== 'DELIVERED' && (
                  <button className="btn btn-outline btn-sm" onClick={() => handleCancel(order.id)}>
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
