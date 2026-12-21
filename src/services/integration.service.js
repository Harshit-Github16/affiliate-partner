import { connectDB } from '@/lib/mongodb';
import { decryptString, encryptString, generatePrefixedKey, sha256 } from '@/lib/crypto';
import { ApiKey } from '@/models';

export function formatApiKeyForAuthorizedOwner(doc) {
  let secretKey = '';
  if (doc.secretKeyEncrypted) {
    try {
      secretKey = decryptString(doc.secretKeyEncrypted) || ''; } catch {
      secretKey = ''; } }
  return {
    _id: String(doc._id),
    id: String(doc._id),
    name: doc.name,
    publishableKey: doc.publishableKey,
    secretKeyMasked: doc.secretKeyMasked,
    secretKey,
    isActive: Boolean(doc.isActive),
    lastUsedAt: doc.lastUsedAt || null,
    revokedAt: doc.revokedAt || null,
    createdAt: doc.createdAt, };
}

export async function provisionApiKeyForCompany({ companyId, userId, name = 'Default Production Key' }) {
  await connectDB();
  const publishableKey = generatePrefixedKey('pk_live_', 18);
  const rawSecretKey = generatePrefixedKey('sk_live_', 24);
  const secretKeyHash = sha256(rawSecretKey);
  const secretKeyEncrypted = encryptString(rawSecretKey);
  const secretKeyMasked = `${rawSecretKey.slice(0, 12)}...${rawSecretKey.slice(-4)}`;

  const doc = await ApiKey.create({
    companyId,
    name,
    publishableKey,
    secretKeyHash,
    secretKeyEncrypted,
    secretKeyMasked,
    isActive: true,
    createdBy: userId, });

  return {
    apiKey: {
      id: String(doc._id),
      name: doc.name,
      publishableKey: doc.publishableKey,
      secretKeyMasked: doc.secretKeyMasked,
      isActive: doc.isActive,
      createdAt: doc.createdAt, },
    rawSecretKey,
  };
}
