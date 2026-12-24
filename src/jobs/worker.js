import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import fs from 'fs';
import path from 'path';

// Load .env.local when run standalone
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

async function startWorker() {
  const { sendEmail } = await import('../lib/mailer.js');
  const { connectDB } = await import('../lib/mongodb.js');
  const { maturePendingCommissions } = await import('../services/commission.service.js');

  await connectDB();

  const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
    maxRetriesPerRequest: null, });

  const emailWorker = new Worker( 'gp-email',
    async (job) => {
      const result = await sendEmail(job.data);
      if (!result.delivered) throw new Error('Email delivery is not configured');
      return result; },
    { connection, concurrency: 5 }
  );

  const commissionWorker = new Worker( 'gp-commission',
    async () => {
      return maturePendingCommissions(); },
    { connection, concurrency: 2 }
  );

  emailWorker.on('completed', (job) => {
    console.info(`[Worker] Email job ${job.id} completed`); });

  emailWorker.on('failed', (job, err) => {
    console.error(`[Worker] Email job ${job?.id} failed:`, err.message); });

  commissionWorker.on('completed', (job, result) => {
    console.info(`[Worker] Commission maturity job ${job.id}:`, result); });

  commissionWorker.on('failed', (job, err) => {
    console.error(`[Worker] Commission maturity job ${job?.id} failed:`, err.message); });

  // Periodic commission maturity check every 15 minutes
  setInterval(() => {
    maturePendingCommissions().catch((err) => {
      console.error('[Worker] Maturity sweep error:', err.message); }); }, 15 * 60 * 1000);

  console.info('GrowPartner BullMQ background worker started.');
}

startWorker().catch((err) => {
  console.error('Worker startup failed:', err);
  process.exit(1);
});
