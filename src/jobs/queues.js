import { Queue } from 'bullmq';
import IORedis from 'ioredis';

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
  conn.on('error', () => {});
  cache.connection = conn;
  return conn;
}

export async function enqueueEmailJob(payload) {
  if (process.env.NODE_ENV === 'test') {
    return { queued: false, skippedInTest: true }; }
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
    return { queued: true, jobId: job.id }; } catch {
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
    return { queued: true, jobId: job.id }; } catch {
    return { queued: false }; }
}
