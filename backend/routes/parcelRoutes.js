const express = require('express');
const { randomInt } = require('crypto');
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const asyncHandler = require('../utils/asyncHandler');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.body.originHubId)) {
      return res.status(400).json({ success: false, message: 'Invalid origin hub' });
    }
    const hub = await Hub.findById(req.body.originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const { destinationCity, weightKg, serviceType, originHubId } = req.body;
    const baseCharge = 50 + 20 * weightKg;
    const charge = Math.round(baseCharge * (serviceType === 'express' ? 1.5 : 1));
    const customer = await Customer.findById(req.user.id).select('email');
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Customer account no longer exists' });
    }

    const parcel = await Parcel.create({
      trackingId: `SP${Date.now()}${randomInt(1000, 10000)}`,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge
    });

    res.status(201).json({ success: true, parcel });
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer.email
    });
  })
);

router.get(
  '/my',
  authGuard,
  authorize('customer'),
  asyncHandler(async (req, res) => {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    return res.json({ success: true, parcels });
  })
);

router.patch(
  '/:id/cancel',
  authGuard,
  asyncHandler(async (req, res) => {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot cancel another customer’s parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    return res.json({ success: true, parcel });
  })
);

router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  asyncHandler(async (req, res) => {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }
    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex < 0 || currentIndex >= FLOW.length - 1) {
      return res.status(400).json({ success: false, message: 'Parcel has no next status' });
    }
    parcel.status = FLOW[currentIndex + 1];
    await parcel.save();
    return res.json({ success: true, parcel });
  })
);

module.exports = router;
