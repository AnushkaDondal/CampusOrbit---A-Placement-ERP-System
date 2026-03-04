import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { ChainCraftService } from './services/chaincraft.service.js';
import { IntegrityService } from './services/integrity.service.js';
import { IPFSService } from './services/ipfs.service.js';
import { AIService } from './services/ai.service.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';

// Routes
import authRoutes from './routes/auth.routes.js';
import studentRoutes from './routes/student.routes.js';
import driveRoutes from './routes/drive.routes.js';
import applicationRoutes from './routes/application.routes.js';
import integrityRoutes from './routes/integrity.routes.js';
import verificationRoutes from './routes/verification.routes.js';
import credentialRoutes from './routes/credential.routes.js';
import disputeRoutes from './routes/dispute.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import adminRoutes from './routes/admin.routes.js';
import companyRoutes from './routes/company.routes.js';
import aiRoutes from './routes/ai.routes.js';

const app = express();

// ─── Services ────────────────────────────────────────────────────────────────
const ccService = new ChainCraftService(config.CHAINCRAFT_API_KEY, config.CHAINCRAFT_BASE_URL);
const integrityService = new IntegrityService(ccService);
const ipfsService = new IPFSService(ccService);
const aiService = new AIService(config.GEMINI_API_KEY);
app.locals.services = { cc: ccService, integrity: integrityService, ipfs: ipfsService, ai: aiService };

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(morgan(config.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(generalLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/drives', driveRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/integrity', integrityRoutes);
app.use('/api/verify', verificationRoutes);
app.use('/api/credentials', credentialRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/ai', aiRoutes);

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
  try {
    const ccHealth = await ccService.healthCheck();
    res.json({ success: true, data: { server: 'ok', chaincraft: ccHealth } });
  } catch {
    res.json({ success: true, data: { server: 'ok', chaincraft: 'unreachable' } });
  }
});

app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
async function start() {
  await connectDB();
  app.listen(config.PORT, () => {
    console.log(`🚀 PlaceChain server running on port ${config.PORT}`);
    console.log(`   ChainCraft: ${config.CHAINCRAFT_BASE_URL}`);
  });
}

start();
