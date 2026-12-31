/**
 * Stackra file contract:
 * Purpose: a compact table for panel lists, drawn with HeroUI.
 * Boundary: presentation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Card, EmptyState, Table } from "@heroui/react";

import type { ResourceTableProps } from "./resource-table-props";

/** Tabular list used by dashboard resource pages. */
export function ResourceTable({ caption, columns, rows, empty }: ResourceTableProps) {
  return (
    <Card className="w-full">
      <Card.Header>
        <Card.Title>{caption}</Card.Title>
      </Card.Header>
      <Card.Content>
        {rows.length === 0 ? (
          <EmptyState>{empty}</EmptyState>
        ) : (
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label={caption}>
                <Table.Header>
                  {columns.map((column, index) => (
                    <Table.Column key={column} isRowHeader={index === 0}>
                      {column}
                    </Table.Column>
                  ))}
                </Table.Header>
                <Table.Body>
                  {rows.map((row) => {
                    const rowKey = row
                      .map((cell) =>
                        typeof cell === "string" || typeof cell === "number" ? String(cell) : "",
                      )
                      .join("|");
                    return (
                      <Table.Row key={`${caption}-${rowKey}`} id={`${caption}-${rowKey}`}>
                        {columns.map((column, index) => (
                          <Table.Cell key={`${column}-${rowKey}`}>{row[index]}</Table.Cell>
                        ))}
                      </Table.Row>
                    );
                  })}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        )}
      </Card.Content>
    </Card>
  );
}
