import type { ReactNode } from "react";

export interface ResponsiveTableColumn<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
}

interface ResponsiveTableProps<T> {
  columns: ResponsiveTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  renderFooter?: ReactNode;
}

export function ResponsiveTable<T>({
  columns,
  rows,
  getRowKey,
  renderFooter,
}: ResponsiveTableProps<T>) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border md:block">
        <table className="w-full table-fixed text-left text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-3 py-3 font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="border-t">
                {columns.map((column) => (
                  <td key={column.key} className="break-words px-3 py-3">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {renderFooter && (
            <tfoot className="border-t bg-muted/30">
              <tr>
                <td colSpan={columns.length} className="px-3 py-3">
                  {renderFooter}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <article
            key={getRowKey(row)}
            className="min-w-0 rounded-xl border bg-card p-4"
          >
            <dl className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-3">
              {columns.map((column) => (
                <div key={column.key} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    {column.label}
                  </dt>
                  <dd className="mt-1 break-words text-sm">
                    {column.render(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
        {renderFooter && (
          <div className="rounded-xl border bg-muted/30 px-4 py-3 text-sm">
            {renderFooter}
          </div>
        )}
      </div>
    </>
  );
}
