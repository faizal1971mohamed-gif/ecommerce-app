const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    if (await User.findOne({ email })) {
      await User.updateOne({ email }, { role: 'admin' });
    } else {
      await User.create({ name: 'Admin', email, password: await bcrypt.hash(password, 10), role: 'admin' });
      console.log('Admin account created: ' + email);
    }
    if (!(await Product.countDocuments())) {
      await Product.insertMany([
        { name: 'Wireless Mouse', description: 'Compact 2.4 GHz mouse', price: 599, stock: 25, category: 'Accessories' },
        { name: 'Mechanical Keyboard', description: 'Blue switches, full size', price: 2499, stock: 10, category: 'Accessories' },
        { name: 'USB-C Cable', description: '1 metre fast charging cable', price: 249, stock: 60, category: 'Accessories' },
        { name: 'Notebook Pack', description: 'Pack of 5 ruled notebooks', price: 350, stock: 40, category: 'Stationery' },
        { name: 'Gel Pens (10)', description: 'Smooth blue gel pens', price: 120, stock: 80, category: 'Stationery' },
        { name: 'Backpack', description: '25 litre laptop backpack', price: 1299, stock: 15, category: 'Bags' },
      ]);
      console.log('Sample products added');
    }
    await mongoose.disconnect();
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
})();
