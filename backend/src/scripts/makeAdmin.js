/**
 * One-time CLI utility to promote an existing registered user to platformAdmin.
 * There is no in-app UI for this by design (an unauthenticated "make me admin"
 * endpoint would be a security hole) - the platform's very first admin has to
 * be created this way. Once you have at least one platformAdmin, they can be
 * given a proper admin screen to promote/demote others (not yet built).
 *
 * Usage:
 *   node src/scripts/makeAdmin.js user@example.com
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const run = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node src/scripts/makeAdmin.js <email>');
    process.exit(1);
  }

  await connectDB();

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    console.error(`No user found with email: ${email}`);
    await mongoose.disconnect();
    process.exit(1);
  }

  user.role = 'platformAdmin';
  await user.save();

  console.log(`${user.email} is now a platformAdmin.`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
