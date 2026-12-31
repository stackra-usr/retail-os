/**
 * Stackra file contract:
 * Purpose: a compact table for panel lists.
 * Boundary: presentation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import type { ResourceTableProps } from "./resource-table-props";

/** Tabular list used by dashboard resource pages. */
export function ResourceTable({ caption, columns, rows, empty }: ResourceTableProps) {
  if (rows.length === 0) return <p>{empty}</p>;
  return (
    <table className="w-full text-start">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} className="border-b border-border p-2 text-start font-medium">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.join("|")}>
            {row.map((cell, index) => (
              <td key={`${columns[index] ?? index}-${cell}`} className="border-b border-border p-2">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
