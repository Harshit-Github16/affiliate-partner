import { NextResponse } from 'next/server';
import { AppError } from './errors';

export const SDK_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Project-Key, X-API-Key, Authorization',
};

export function sdkOptionsResponse() {
  return new NextResponse(null, { status: 204, headers: SDK_CORS_HEADERS });
}

export function successResponse(data = {}, message = 'Operation completed successfully', status = 200, headers = {}) {
  return NextResponse.json(
    {
      success: true,
      message,
      data, },
    { status, headers }
  );
}

export function errorResponse(message = 'Invalid request', status = 400, data = null, headers = {}) {
  return NextResponse.json(
    {
      success: false,
      message,
      data, },
    { status, headers }
  );
}

export function handleApiError(error, headers = {}) {
  if (error instanceof AppError) {
    return errorResponse(error.message, error.statusCode, error.details || null, headers); }

  if (error instanceof SyntaxError) {
    return errorResponse('Invalid JSON payload', 400, null, headers); }

  if (error?.name === 'ZodError') {
    const fieldErrors = error.errors?.map((e) => ({
      path: e.path.join('.'),
      message: e.message, }));
    return errorResponse('Validation failed', 422, { errors: fieldErrors }, headers); }

  if (error?.code === 11000) {
    const keys = Object.keys(error.keyPattern || {});
    return errorResponse( `Duplicate value for ${keys.join(', ') || 'unique field'}`,
      409,
      null,
      headers
    ); }

  if (error?.name === 'CastError') {
    return errorResponse('Invalid identifier format', 400, null, headers); }

  console.error('[API Error]', error);
  return errorResponse('Internal server error', 500, null, headers);
}
