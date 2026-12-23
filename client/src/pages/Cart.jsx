import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Cart() {
  const nav = useNavigate();
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [error, setError] = useState('');

  useEffect(() => { api('/cart').then(setCart).catch((err) => setError(err.message)); }, []);

  async function run(fn) {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
  }
  const change = (item, qty) => run(async () => setCart(await api('/cart/items/' + item.product._id, { method: 'PUT', body: { qty } })));
  const remove = (item) => run(async () => setCart(await api('/cart/items/' + item.product._id, { method: 'DELETE' })));
  const checkout = () => run(async () => {
    await api('/orders', { method: 'POST' });
    nav('/orders');
  });

  return (
    <div className="card">
      <h2>My Cart</h2>
      {error && <p className="error">{error}</p>}
      {cart.items.length === 0 && <p className="muted">Your cart is empty.</p>}
      <ul>
        {cart.items.map((item) => (
          <li key={item.product._id}>
            <span className="grow">{item.product.name} <small>₹{item.product.price.toFixed(2)} each</small></span>
            <button className="secondary sm" disabled={item.qty <= 1} onClick={() => change(item, item.qty - 1)}>-</button>
            <span>{item.qty}</span>
            <button className="secondary sm" onClick={() => change(item, item.qty + 1)}>+</button>
            <button className="danger sm" onClick={() => remove(item)}>Remove</button>
          </li>
        ))}
      </ul>
      {cart.items.length > 0 && (
        <div className="row">
          <strong className="grow">Total: ₹{cart.total.toFixed(2)}</strong>
          <button onClick={checkout}>Place order</button>
        </div>
      )}
    </div>
  );
}
