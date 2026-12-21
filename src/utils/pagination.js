export function parsePaginationParams(searchParams, defaults = { page: 1, limit: 20, maxLimit: 100 }) {
  const page = Math.max(1, parseInt(searchParams.get('page') || String(defaults.page), 10) || 1);
  const rawLimit = parseInt(searchParams.get('limit') || String(defaults.limit), 10) || defaults.limit;
  const limit = Math.min(defaults.maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') === 'asc' ? 1 : -1;
  const search = (searchParams.get('search') || '').trim();
  const status = (searchParams.get('status') || '').trim();
  const cursor = (searchParams.get('cursor') || '').trim();

  return { page, limit, skip, sortBy, sortOrder, search, status, cursor };
}

export function buildPaginationMeta({ total, page, limit, nextCursor = null }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    nextCursor, };
}

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
