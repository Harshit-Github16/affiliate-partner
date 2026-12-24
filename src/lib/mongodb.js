import mongoose from 'mongoose';
import { AppError } from './errors';

const globalForMongoose = globalThis;

if (!globalForMongoose.__mongooseCache) {
  globalForMongoose.__mongooseCache = {
    conn: null,
    promise: null,
    supportsTransactions: null, };
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/growpartner';
  const cache = globalForMongoose.__mongooseCache;

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn; }

  if (!cache.promise) {
    mongoose.set('strictQuery', true);
    cache.promise = mongoose
      .connect(uri, {
        maxPoolSize: 20,
        serverSelectionTimeoutMS: 5000, })
      .then((m) => {
        cache.conn = m;
        return m; })
      .catch((err) => {
        cache.promise = null;
        throw err; }); }

  return cache.promise;
}

export async function supportsMongoTransactions() {
  const cache = globalForMongoose.__mongooseCache;
  if (typeof cache.supportsTransactions === 'boolean') {
    return cache.supportsTransactions; }
  try {
    await connectDB();
    const admin = mongoose.connection.db.admin();
    const hello = await admin.command({ hello: 1 });
    cache.supportsTransactions = Boolean(hello.setName || hello.msg === 'isdbgrid'); } catch {
    return false; }
  return cache.supportsTransactions;
}

export async function requireMongoTransactions() {
  if (!(await supportsMongoTransactions())) {
    throw new AppError('Financial operations require transaction-capable MongoDB', 503, 'TRANSACTIONS_REQUIRED');
  }
}

export async function withTransaction(fn) {
  await connectDB();
  await requireMongoTransactions();
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session); });
    return result; } finally {
    await session.endSession(); }
}
