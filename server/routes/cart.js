const router = require('express').Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');

router.use(require('../middleware/auth'));

async function view(userId) {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  const items = (cart?.items || []).filter((i) => i.product).map((i) => ({ product: i.product, qty: i.qty }));
  const total = Math.round(items.reduce((sum, i) => sum + i.product.price * i.qty, 0) * 100) / 100;
  return { items, total };
}

const sameId = (a, b) => String(a) === String(b);

router.get('/', async (req, res) => res.json(await view(req.userId)));

router.post('/items', async (req, res) => {
  const { productId } = req.body || {};
  const qty = req.body?.qty === undefined ? 1 : req.body.qty;
  if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ message: 'qty must be a whole number, 1 or more' });
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const cart = (await Cart.findOne({ user: req.userId })) || new Cart({ user: req.userId, items: [] });
  const line = cart.items.find((i) => sameId(i.product, product._id));
  const total = (line ? line.qty : 0) + qty;
  if (total > product.stock) return res.status(400).json({ message: 'Only ' + product.stock + ' in stock' });
  if (line) line.qty = total;
  else cart.items.push({ product: product._id, qty });
  await cart.save();
  res.json(await view(req.userId));
});

router.put('/items/:productId', async (req, res) => {
  const qty = req.body?.qty;
  if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ message: 'qty must be a whole number, 1 or more' });
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (qty > product.stock) return res.status(400).json({ message: 'Only ' + product.stock + ' in stock' });
  const cart = await Cart.findOne({ user: req.userId });
  const line = cart?.items.find((i) => sameId(i.product, product._id));
  if (!line) return res.status(404).json({ message: 'Item is not in your cart' });
  line.qty = qty;
  await cart.save();
  res.json(await view(req.userId));
});

router.delete('/items/:productId', async (req, res) => {
  await Cart.updateOne({ user: req.userId }, { $pull: { items: { product: req.params.productId } } });
  res.json(await view(req.userId));
});

module.exports = router;
