// Read-only inventory: use a read-only database account and an isolated snapshot.
import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required; use a read-only account on a snapshot.');
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;
  const counts = async (collection, pipeline) => db.collection(collection).aggregate(pipeline).toArray();
  const byField = (field) => [ { $group: { _id: { $ifNull: [`$${field}`, 'legacy_missing'] }, count: { $sum: 1 } } }, { $sort: { _id: 1 } } ];
  const result = {
    conversionProcessing: await counts('conversions', byField('processingStatus')),
    payoutSettlementEvidence: await counts('payoutrequests', byField('settlementEvidence')),
    unresolvedRefunds: await db.collection('conversions').countDocuments({ paymentStatus: { $in: ['refunded', 'partially_refunded'] }, originalConversionId: null }),
  };
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error('Audit failed:', error.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
