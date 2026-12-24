import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { sendEmail } from '@/lib/mailer';

const globalForQueues = globalThis;

if (!globalForQueues.__gpQueues) {
  globalForQueues.__gpQueues = {
    connection: null,
    emailQueue: null,
    commissionQueue: null, };
}

function getQueueConnection() {
  const cache = globalForQueues.__gpQueues;
  if (cache.connection) return cache.connection;

  const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  const conn = new IORedis(url, {
    maxRetriesPerRequest: null,
    enableOfflineQueue: false,
    lazyConnect: true,
    retryStrategy: () => null, });
  conn.on('error', (error) => console.error('[Queue] Redis connection error', error.code || 'CONNECTION_ERROR'));
  cache.connection = conn;
  return conn;
}

export async function enqueueEmailJob(payload) {
  if (process.env.NODE_ENV === 'test') {
    return { queued: false, skippedInTest: true }; }
  // SMTP is the default so account emails do not silently depend on a worker.
  // Queue mode is opt-in and requires a running Redis instance and worker.
  if (process.env.EMAIL_DELIVERY_MODE !== 'queue') {
    try {
      const result = await sendEmail(payload);
      if (!result.delivered) console.error('[Mailer] SMTP delivery is not configured');
      return { queued: false, delivered: result.delivered };
    } catch (error) {
      console.error('[Mailer] SMTP delivery failed', error.code || 'DELIVERY_ERROR');
      return { queued: false, delivered: false };
    }
  }
  try {
    const cache = globalForQueues.__gpQueues;
    const connection = getQueueConnection();
    if (connection.status === 'wait') {
      await connection.connect(); }
    if (!cache.emailQueue) {
      cache.emailQueue = new Queue('gp-email', { connection }); }
    const job = await cache.emailQueue.add('send-email', payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 100,
      removeOnFail: 200, });
    return { queued: true, jobId: job.id }; } catch (error) {
    console.error('[Queue] Email enqueue failed', error.code || 'QUEUE_ERROR');
    return { queued: false }; }
}

export async function enqueueCommissionMaturityJob(payload = {}) {
  if (process.env.NODE_ENV === 'test') {
    return { queued: false, skippedInTest: true }; }
  try {
    const cache = globalForQueues.__gpQueues;
    const connection = getQueueConnection();
    if (connection.status === 'wait') {
      await connection.connect(); }
    if (!cache.commissionQueue) {
      cache.commissionQueue = new Queue('gp-commission', { connection }); }
    const job = await cache.commissionQueue.add('mature-commissions', payload, {
      removeOnComplete: 50,
      removeOnFail: 100, });
    return { queued: true, jobId: job.id }; } catch (error) {
    console.error('[Queue] Commission enqueue failed', error.code || 'QUEUE_ERROR');
    return { queued: false }; }
}
