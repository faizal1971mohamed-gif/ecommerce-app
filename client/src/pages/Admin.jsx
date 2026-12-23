import { useEffect, useState } from 'react';
import { api } from '../api.js';

const EMPTY = { name: '', description: '', price: '', stock: '', category: '', imageUrl: '' };
const STATUSES = ['placed', 'shipped', 'delivered', 'cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => Promise.all([api('/products'), api('/orders/all')])
    .then(([p, o]) => { setProducts(p); setOrders(o); })
    .catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);

  async function run(fn) {
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (!body.category) delete body.category;
      await api(editId ? '/products/' + editId : '/products', { method: editId ? 'PUT' : 'POST', body });
      setForm(EMPTY);
      setEditId(null);
    });
  };
  const edit = (p) => {
    setEditId(p._id);
    setForm({ name: p.name, description: p.description, price: p.price, stock: p.stock, category: p.category, imageUrl: p.imageUrl });
  };
  const remove = (p) => window.confirm('Delete ' + p.name + '?') && run(() => api('/products/' + p._id, { method: 'DELETE' }));
  const setStatus = (o, status) => run(() => api('/orders/' + o._id + '/status', { method: 'PUT', body: { status } }));

  return (
    <div className="card">
      <h2>Admin Dashboard</h2>
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className={tab === 'products' ? 'active' : 'secondary'} onClick={() => setTab('products')}>Products</button>
        <button className={tab === 'orders' ? 'active' : 'secondary'} onClick={() => setTab('orders')}>Orders ({orders.length})</button>
      </div>

      {tab === 'products' && (
        <>
          <form onSubmit={save} className="row wrap">
            <input required placeholder="Name" value={form.name} onChange={set('name')} />
            <input required type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={set('price')} />
            <input required type="number" min="0" step="1" placeholder="Stock" value={form.stock} onChange={set('stock')} />
            <input placeholder="Category" value={form.category} onChange={set('category')} />
            <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={set('imageUrl')} />
            <input placeholder="Description" value={form.description} onChange={set('description')} />
            <button>{editId ? 'Save changes' : 'Add product'}</button>
            {editId && <button type="button" className="secondary" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}
          </form>
          <table>
            <thead><tr><th>Name</th><th>Price</th><th>Stock</th><th>Category</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td><td>₹{p.price}</td><td>{p.stock}</td><td>{p.category}</td>
                  <td>
                    <button className="secondary sm" onClick={() => edit(p)}>Edit</button>{' '}
                    <button className="danger sm" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {tab === 'orders' && (
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-6)}</td>
                <td>{o.user ? o.user.name : 'Deleted user'}</td>
                <td>{o.items.map((i) => i.qty + ' x ' + i.name).join(', ')}</td>
                <td>₹{o.total.toFixed(2)}</td>
                <td>
                  <select value={o.status} disabled={o.status === 'cancelled'} onChange={(e) => setStatus(o, e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
