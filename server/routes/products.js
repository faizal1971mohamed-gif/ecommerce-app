const router = require('express').Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const FIELDS = ['name', 'description', 'price', 'stock', 'category', 'imageUrl'];
const pick = (body = {}) => Object.fromEntries(FIELDS.filter((k) => k in body).map((k) => [k, body[k]]));

router.get('/', async (req, res) => {
  const { q, category } = req.query;
  const filter = {};
  if (typeof q === 'string' && q.trim()) filter.name = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (typeof category === 'string' && category) filter.category = category;
  res.json(await Product.find(filter).sort('-createdAt'));
});

router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// admin only from here
router.post('/', auth, auth.admin, async (req, res) => {
  res.status(201).json(await Product.create(pick(req.body)));
});

router.put('/:id', auth, auth.admin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.delete('/:id', auth, auth.admin, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

module.exports = router;
