import Redis from 'ioredis';

const globalForRedis = globalThis;

if (!globalForRedis.__redisCache) {
  globalForRedis.__redisCache = {
    client: null,
    available: null,
    memoryFallback: new Map(), };
}

export function getRedisClient() {
  const cache = globalForRedis.__redisCache;
  if (cache.client) return cache.client;

  const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  const client = new Redis(url, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    lazyConnect: true,
    retryStrategy: () => null, });

  client.on('error', () => {
    cache.available = false; });

  client.on('ready', () => {
    cache.available = true; });

  cache.client = client;
  return client;
}

export async function redisGet(key) {
  const cache = globalForRedis.__redisCache;
  try {
    const client = getRedisClient();
    if (client.status === 'wait') {
      await client.connect(); }
    return await client.get(key); } catch {
    const entry = cache.memoryFallback.get(key);
    if (!entry) return null;
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      cache.memoryFallback.delete(key);
      return null; }
    return entry.value; }
}

export async function redisSet(key, value, ttlSeconds = null) {
  const cache = globalForRedis.__redisCache;
  try {
    const client = getRedisClient();
    if (client.status === 'wait') {
      await client.connect(); }
    if (ttlSeconds) {
      await client.set(key, value, 'EX', ttlSeconds); } else {
      await client.set(key, value); }
    return true; } catch {
    cache.memoryFallback.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null, });
    return true; }
}

export async function redisDel(key) {
  const cache = globalForRedis.__redisCache;
  try {
    const client = getRedisClient();
    if (client.status === 'wait') {
      await client.connect(); }
    await client.del(key);
  } catch {
    // ignore
  }
  cache.memoryFallback.delete(key);
}

export async function redisIncrWithExpiry(key, windowSeconds) {
  const cache = globalForRedis.__redisCache;
  try {
    const client = getRedisClient();
    if (client.status === 'wait') {
      await client.connect(); }
    const count = await client.incr(key);
    if (count === 1) {
      await client.expire(key, windowSeconds); }
    return count; } catch {
    const now = Date.now();
    const existing = cache.memoryFallback.get(key);
    if (!existing || (existing.expiresAt && existing.expiresAt < now)) {
      cache.memoryFallback.set(key, {
        value: 1,
        expiresAt: now + windowSeconds * 1000, });
      return 1; }
    existing.value += 1;
    return existing.value; }
}
