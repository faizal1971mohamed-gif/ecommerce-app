import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Products() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api('/products?' + new URLSearchParams({ q })).then(setProducts).catch((err) => setError(err.message));
  }, [q]);

  async function add(product) {
    if (!user) return nav('/login');
    setError('');
    setMessage('');
    try {
      await api('/cart/items', { method: 'POST', body: { productId: product._id, qty: 1 } });
      setMessage(product.name + ' added to cart');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="row">
        <input placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}
      {products.length === 0 && <p className="muted">No products found.</p>}
      <div className="grid">
        {products.map((p) => (
          <div className="product" key={p._id}>
            {p.imageUrl && <img src={p.imageUrl} alt={p.name} />}
            <strong>{p.name}</strong>
            <span className="muted">{p.category}</span>
            <span>{p.description}</span>
            <span className="price">₹{p.price.toFixed(2)}</span>
            <small>{p.stock > 0 ? p.stock + ' in stock' : 'Out of stock'}</small>
            <button disabled={p.stock < 1} onClick={() => add(p)}>Add to cart</button>
          </div>
        ))}
      </div>
    </div>
  );
}
