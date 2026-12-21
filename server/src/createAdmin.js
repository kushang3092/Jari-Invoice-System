// Usage: npm run create-admin -- <username> <password>
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

const [username, password] = process.argv.slice(2);
if (!username || !password) {
  console.log('Usage: npm run create-admin -- <username> <password>');
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URI);
if (await User.exists({ role: 'admin' })) {
  console.log('An admin already exists. Nothing created.');
} else {
  await User.create({ username, password: await bcrypt.hash(password, 10), role: 'admin' });
  console.log(`Admin "${username}" created.`);
}
await mongoose.disconnect();
