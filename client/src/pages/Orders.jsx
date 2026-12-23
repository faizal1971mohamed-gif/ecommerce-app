import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { api('/orders').then(setOrders).catch((err) => setError(err.message)); }, []);

  return (
    <div className="card">
      <h2>My Orders</h2>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div key={o._id} className="post">
          <div className="row">
            <strong className="grow">Order #{o._id.slice(-6)} - {new Date(o.createdAt).toLocaleDateString()}</strong>
            <span className="badge">{o.status}</span>
          </div>
          {o.items.map((i) => <div key={i._id}>{i.qty} x {i.name} - ₹{(i.price * i.qty).toFixed(2)}</div>)}
          <strong>Total: ₹{o.total.toFixed(2)}</strong>
        </div>
      ))}
    </div>
  );
}
