const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: passwordHash, phone, role: 'customer' });
    return res.status(201).json({
      success: true,
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role }
    });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer || !(await bcrypt.compare(password || '', customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: customer.id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    return res.json({
      success: true,
      token,
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role }
    });
  })
);

module.exports = router;
