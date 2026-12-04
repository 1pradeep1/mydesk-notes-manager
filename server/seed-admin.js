const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const email = (process.env.ADMIN_EMAIL || 'admin@mydesk.app').toLowerCase();
const password = process.env.ADMIN_PASSWORD || 'Admin12345';

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const hash = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.password = hash;
    existing.isActive = true;
    await existing.save();
    console.log('Admin updated:', email);
  } else {
    await User.create({ name: 'Admin', email, password: hash, role: 'admin' });
    console.log('Admin created:', email);
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});