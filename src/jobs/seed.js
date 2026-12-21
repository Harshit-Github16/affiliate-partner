import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import argon2 from 'argon2';

const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      const k = trimmed.slice(0, idx).trim();
      const v = trimmed.slice(idx + 1).trim();
      if (!process.env[k]) process.env[k] = v; } }
}

async function hashPw(pw) {
  return argon2.hash(pw, { type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 });
}

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/growpartner';
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const now = new Date();

  const existingDemoAdmin = await db.collection('users').findOne({ email: 'admin@gmail.com' });
  if (!existingDemoAdmin) {
    await db.collection('users').insertOne({
      name: 'Super Admin',
      email: 'admin@gmail.com',
      mobile: '+91-9800000000',
      passwordHash: await hashPw('12345678'),
      role: 'super_admin',
      companyId: null,
      status: 'active',
      emailVerifiedAt: now,
      mfaEnabled: false,
      failedLoginAttempts: 0,
      createdAt: now,
      updatedAt: now, });
    console.info('Created Super Admin account: admin@gmail.com / 12345678'); } else {
    console.info('Super Admin account (admin@gmail.com) already exists.'); }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
