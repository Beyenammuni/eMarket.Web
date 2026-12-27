import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";
import { LoadingState, EmptyState } from "./States";

export interface DataTableColumn<Row> {
  key: string;
  header: ReactNode;
  /** Render the cell content. */
  cell: (row: Row) => ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<Row> {
  columns: Array<DataTableColumn<Row>>;
  rows: Row[];
  rowKey: (row: Row) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  emptyIcon?: ReactNode;
  /** Sticky footer pagination. */
  page?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  /** Compact rows for dense admin tables. */
  dense?: boolean;
  className?: string;
}

export default function DataTable<Row>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyTitle = "Kayıt bulunamadı",
  emptyDescription,
  emptyAction,
  emptyIcon,
  page,
  pageSize,
  totalCount,
  onPageChange,
  dense = false,
  className = "",
}: DataTableProps<Row>) {
  const cellPadding = dense ? "px-4 py-2.5" : "px-4 py-3.5 sm:px-5";
  const totalPages =
    page && pageSize && totalCount ? Math.max(1, Math.ceil(totalCount / pageSize)) : null;

  if (loading && rows.length === 0) {
    return (
      <div className={className}>
        <LoadingState />
      </div>
    );
  }

  if (!loading && rows.length === 0) {
    return (
      <div className={className}>
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="scroll-slim w-full overflow-x-auto">
        <table className="w-full min-w-160 border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-mist/60">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 text-[11px] font-bold uppercase tracking-[0.07em] text-ink-muted sm:px-5 ${column.headerClassName ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="border-b border-line/70 transition-colors duration-100 last:border-0 hover:bg-pine-50/50"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`align-middle text-[13px] text-ink-soft ${cellPadding} ${column.className ?? ""}`}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages && totalPages > 1 && page && onPageChange && (
        <footer className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
          <p className="text-xs text-ink-muted">
            Sayfa {page} / {totalPages}
            {totalCount !== undefined && ` · ${totalCount} kayıt`}
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(page - 1)}
              aria-label="Önceki sayfa"
            >
              <ChevronLeft size={15} />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
              aria-label="Sonraki sayfa"
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </footer>
      )}
    </div>
  );
}
