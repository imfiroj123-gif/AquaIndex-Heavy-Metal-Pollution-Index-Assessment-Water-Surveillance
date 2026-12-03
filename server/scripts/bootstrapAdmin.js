const crypto = require('crypto');
const path = require('path');
const mongoose = require('mongoose');
const User = require('../src/models/User');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const ADMIN_EMAIL = 'admin@environmental.org';
const DATABASE_NAME = 'aquaindex';

async function bootstrapAdmin() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  const temporaryPassword = crypto.randomBytes(32).toString('base64url');
  await mongoose.connect(process.env.MONGODB_URI, { dbName: DATABASE_NAME });

  try {
    let admin = await User.findOne({ email: ADMIN_EMAIL });

    if (admin) {
      admin.role = 'admin';
      admin.passwordHash = await User.hashPassword(temporaryPassword);
      await admin.save();
      console.log(`[Admin Bootstrap] Reset admin account ${ADMIN_EMAIL}.`);
    } else {
      admin = await User.create({
        name: 'AquaIndex Administrator',
        username: 'admin',
        email: ADMIN_EMAIL,
        passwordHash: await User.hashPassword(temporaryPassword),
        role: 'admin',
      });
      console.log(`[Admin Bootstrap] Created admin account ${admin.email}.`);
    }

    console.log(`Temporary password: ${temporaryPassword}`);
  } finally {
    await mongoose.disconnect();
  }
}

bootstrapAdmin().catch((error) => {
  console.error('[Admin Bootstrap] Failed:', error.message);
  process.exitCode = 1;
});
