const router = require('express').Router();
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const STATUSES = ['placed', 'shipped', 'delivered', 'cancelled'];
router.use(auth);

// checkout: turns the cart into an order and reduces stock
router.post('/', async (req, res) => {
  const cart = await Cart.findOne({ user: req.userId }).populate('items.product');
  const lines = (cart?.items || []).filter((i) => i.product);
  if (!lines.length) return res.status(400).json({ message: 'Cart is empty' });
  const taken = [];
  for (const line of lines) {
    const ok = await Product.findOneAndUpdate({ _id: line.product._id, stock: { $gte: line.qty } }, { $inc: { stock: -line.qty } });
    if (!ok) {
      for (const t of taken) await Product.updateOne({ _id: t.product._id }, { $inc: { stock: t.qty } });
      return res.status(400).json({ message: 'Not enough stock for ' + line.product.name });
    }
    taken.push(line);
  }
  const total = Math.round(lines.reduce((sum, l) => sum + l.product.price * l.qty, 0) * 100) / 100;
  const order = await Order.create({
    user: req.userId,
    items: lines.map((l) => ({ product: l.product._id, name: l.product.name, price: l.product.price, qty: l.qty })),
    total,
  });
  cart.items = [];
  await cart.save();
  res.status(201).json(order);
});

router.get('/', async (req, res) => {
  res.json(await Order.find({ user: req.userId }).sort('-createdAt'));
});

router.get('/all', auth.admin, async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort('-createdAt'));
});

router.put('/:id/status', auth.admin, async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'status must be one of: ' + STATUSES.join(', ') });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status === 'cancelled') return res.status(400).json({ message: 'A cancelled order cannot be changed' });
  if (status === 'cancelled') {
    for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
  }
  order.status = status;
  await order.save();
  res.json(order);
});

module.exports = router;
