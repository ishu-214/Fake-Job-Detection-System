const bcrypt = require('bcryptjs');
const User = require('../../models/User');

/**
 * Seeds initial user and admin accounts if the users collection is empty.
 * Never logs credentials or passwords to stdout.
 */
async function seedUsers() {
  const count = await User.countDocuments();
  if (count > 0) {
    const admin = await User.findOne({ role: 'admin' });
    const analyst = await User.findOne({ role: 'user' });
    return { admin, analyst, seeded: false };
  }

  const salt = await bcrypt.genSalt(12);
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
  const userPass = process.env.SEED_USER_PASSWORD || 'User@1234';

  const [admin, analyst, reviewer] = await User.insertMany([
    {
      name: 'System Administrator',
      email: process.env.SEED_ADMIN_EMAIL || 'admin@jobshield.ai',
      passwordHash: await bcrypt.hash(adminPass, salt),
      role: 'admin',
      isActive: true,
    },
    {
      name: 'Priya Nair',
      email: process.env.SEED_USER_EMAIL || 'priya.nair@jobshield.ai',
      passwordHash: await bcrypt.hash(userPass, salt),
      role: 'user',
      isActive: true,
    },
    {
      name: 'Arjun Mehta',
      email: 'arjun.mehta@jobshield.ai',
      passwordHash: await bcrypt.hash(userPass, salt),
      role: 'user',
      isActive: true,
    },
  ]);

  return { admin, analyst, reviewer, seeded: true };
}

module.exports = seedUsers;
