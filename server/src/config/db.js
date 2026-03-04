import mongoose from 'mongoose';
import { config } from './env.js';

const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

export async function connectDB() {
  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    try {
      await mongoose.connect(config.MONGODB_URI);
      console.log('✅ MongoDB connected');

      mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
      mongoose.connection.on('error', (err) => console.error('MongoDB error:', err));
      return;
    } catch (err) {
      attempt++;
      console.error(`MongoDB connection attempt ${attempt} failed: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        console.log(`Retrying in ${RETRY_DELAY / 1000}s...`);
        await new Promise(r => setTimeout(r, RETRY_DELAY));
      }
    }
  }

  console.error('❌ Could not connect to MongoDB after 3 attempts');
  process.exit(1);
}
