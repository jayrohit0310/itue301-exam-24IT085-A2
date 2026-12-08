const express = require('express');
const Hub = require('../models/Hub');
const hubCache = require('../cache/hubCache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
const HUBS_CACHE_KEY = 'hubs:all';

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cachedHubs });
    }
    const hubs = await Hub.find().sort({ city: 1, name: 1 });
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, hubs });
  })
);

router.patch(
  '/:id',
  authGuard,
  authorize('agent'),
  asyncHandler(async (req, res) => {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }
    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_CACHE_KEY);
    return res.json({ success: true, hub });
  })
);

module.exports = router;
