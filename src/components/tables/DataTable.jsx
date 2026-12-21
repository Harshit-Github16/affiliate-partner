'use client';

import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, EmptyState, Skeleton, Button } from '@/components/ui';

export default function DataTable({
  columns = [],
  rows = [],
  loading = false,
  search = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  statusFilter = '',
  onStatusFilterChange,
  statusOptions = [],
  pagination,
  onPageChange,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction,
  toolbarExtra,
}) {
  return (
    <Card className="overflow-hidden">
      {(onSearchChange || statusOptions.length > 0 || toolbarExtra) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1eb] px-5 py-5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            {onSearchChange && (
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-white/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-xl border border-[#3a4241] bg-[#142423] py-2 pl-8 pr-3 text-xs text-white placeholder:text-white/40 transition-colors focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/10"
                />
              </div>
            )}

            {statusOptions.length > 0 && onStatusFilterChange && (
              <select
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
                className="rounded-xl border border-[#3a4241] bg-[#142423] px-3 py-2 text-xs text-white focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/10"
              >
                <option value="">All Statuses</option>
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          </div>
          {toolbarExtra}
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5 p-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-full bg-[#142423]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="p-6">
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e8eee5] bg-[#f8faf7] text-[10px] font-semibold uppercase tracking-[0.11em] text-[#88968a]">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="whitespace-nowrap px-5 py-3.5">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf1eb]">
              {rows.map((row, idx) => (
                <tr
                  key={row._id || row.id || idx}
                  className="transition-colors duration-150 hover:bg-[#f8faf7]"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-3.5 text-white/85">
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#3a4241] px-5 py-3.5 text-xs text-white/60">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasPrev}
              onClick={() => onPageChange?.(pagination.page - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => onPageChange?.(pagination.page + 1)}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
