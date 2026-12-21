import { redisIncrWithExpiry } from './redis';
import { RateLimitError } from './errors';

export async function checkRateLimit({ key, maxRequests = 30, windowSeconds = 60 }) {
  const count = await redisIncrWithExpiry(`rl:${key}`, windowSeconds);
  if (count > maxRequests) {
    throw new RateLimitError(); }
  return { remaining: Math.max(0, maxRequests - count), limit: maxRequests };
}

export function getClientIp(req) {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim(); }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}
