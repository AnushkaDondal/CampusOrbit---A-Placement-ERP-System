/**
 * One-time seed: creates the initial college so registration can proceed.
 * Run once: node src/seed.js
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import { College } from './models/College.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/placechain';

async function seed() {
  await mongoose.connect(MONGODB_URI);

  const existing = await College.findOne({});
  if (existing) {
    console.log(`✅ College already exists: "${existing.name}" (code: ${existing.code})`);
    console.log(`   Use college code "${existing.code}" when registering.`);
    process.exit(0);
  }

  const college = await College.create({
    name: 'Demo College of Engineering',
    code: 'DEMO',
  });

  console.log(`✅ College created: "${college.name}"`);
  console.log(`   College code: ${college.code}`);
  console.log(`   Use code "DEMO" when registering your admin account.`);
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
