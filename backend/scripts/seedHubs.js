require('dotenv').config();
const connectDatabase = require('../config/database');
const Hub = require('../models/Hub');

async function seedHubs() {
  await connectDatabase();
  const hubs = [
    { name: 'Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
    { name: 'Station Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'North Hub', city: 'Ahmedabad', pincode: '380001', isOperational: false }
  ];

  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name, city: hub.city }, { $setOnInsert: hub }, { upsert: true });
  }
  console.log('[SEED] Hub records are ready');
  const mongoose = require('mongoose');
  await mongoose.disconnect();
}

seedHubs().catch((error) => {
  console.error('[SEED] Failed:', error.message);
  process.exitCode = 1;
});
