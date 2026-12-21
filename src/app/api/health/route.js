import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { successResponse, handleApiError } from '@/lib/api-response';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await connectDB();
    const dbOk = mongoose.connection.readyState === 1;
    return successResponse({ status: 'ok', database: dbOk ? 'connected' : 'disconnected' }, 'Healthy'); } catch (error) {
    return handleApiError(error); }
}
