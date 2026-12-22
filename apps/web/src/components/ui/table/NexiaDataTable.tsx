/**
 * NexiaDataTable.tsx — Tabla con prioridad de columnas, lista en móvil y ordenación.
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NexiaSkeletonLine, NexiaSkeletonRow } from "@/components/ui/skeleton";
import {
    NEXIA_DATA_TABLE,
    NEXIA_DATA_TABLE_BODY,
    NEXIA_DATA_TABLE_DETAIL_ROW,
    NEXIA_DATA_TABLE_LIST_DIVIDER,
    NEXIA_DATA_TABLE_MOBILE_SORT,
    NEXIA_DATA_TABLE_MOBILE_SORT_LABEL,
    NEXIA_DATA_TABLE_MOBILE_SORT_SELECT,
    NEXIA_DATA_TABLE_MORE_LABEL,
    NEXIA_DATA_TABLE_PLAIN_BLEED,
    NEXIA_DATA_TABLE_ROOT,
    NEXIA_DATA_TABLE_ROW,
    NEXIA_DATA_TABLE_SORT_BUTTON,
    nexiaDataTableCellClass,
    nexiaDataTableHeadCellClass,
    nexiaDataTableListClass,
    nexiaDataTablePanelClass,
    nexiaDataTablePriorityClass,
} from "./dataTablePresentation";
import {
    ListRow,
    MoreDataGrid,
    MoreDataToggle,
    RowAnchor,
    SortIcon,
} from "./nexiaDataTableParts";
import {
    anchorColumnId,
    ariaSort,
    nextDirection,
    tertiaryColumns,
} from "./nexiaDataTableSort";
import type {
    NexiaDataTableColumn,
    NexiaDataTableProps,
    NexiaDataTableSort,
    NexiaDataTableStatus,
    NexiaSortDirection,
} from "./nexiaDataTableTypes";

export type {
    NexiaDataTableColumn,
    NexiaDataTableProps,
    NexiaDataTableSort,
    NexiaDataTableStatus,
    NexiaSortDirection,
};

function MobileSortBar<T>({
    columns,
    sort,
    onSortChange,
}: {
    columns: NexiaDataTableColumn<T>[];
    sort: NexiaDataTableSort | null | undefined;
    onSortChange: (columnId: string, direction: NexiaSortDirection) => void;
}) {
    const sortable = columns.filter((column) => column.sortable === true);
    if (sortable.length === 0) return null;
    const value = sort?.columnId ?? "";
    return (
        <div className={NEXIA_DATA_TABLE_MOBILE_SORT}>
            <label htmlFor="nexia-table-sort" className={NEXIA_DATA_TABLE_MOBILE_SORT_LABEL}>
                Ordenar por
            </label>
            <select
                id="nexia-table-sort"
                name="nexia-table-sort"
                className={NEXIA_DATA_TABLE_MOBILE_SORT_SELECT}
                value={value}
                onChange={(event) => {
                    const columnId = event.target.value;
                    const direction =
                        sort?.columnId === columnId
                            ? nextDirection(sort, columnId)
                            : "asc";
                    onSortChange(columnId, direction);
                }}
            >
                {sort == null ? (
                    <option value="" disabled>
                        Elige una columna
                    </option>
                ) : null}
                {sortable.map((column) => (
                    <option key={column.id} value={column.id}>
                        {column.header}
                    </option>
                ))}
            </select>
        </div>
    );
}

export function NexiaDataTable<T>({
    caption,
    columns,
    rows,
    getRowKey,
    getRowLabel,
    getRowHref,
    onRowActivate,
    sort = null,
    onSortChange,
    status = "ready",
    empty,
    error,
    loadingRowCount = 6,
    pagination,
    className,
    surface = "card",
}: NexiaDataTableProps<T>) {
    const showLoading = status === "loading";
    const showRows = status === "ready" && rows.length > 0;
    const [expandedKeys, setExpandedKeys] = React.useState<Set<string>>(() => new Set());
    const detailColumns = tertiaryColumns(columns);
    const showMoreData = detailColumns.length > 0;

    const toggleExpanded = React.useCallback((key: string) => {
        setExpandedKeys((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    }, []);

    if (!showLoading && !showRows) {
        return <div className={cn("w-full min-w-0", className)}>{status === "error" ? error : empty}</div>;
    }

    const anchorId = anchorColumnId(columns);
    const skeletonKeys = Array.from({ length: loadingRowCount }, (_, index) => `skeleton-${index}`);

    return (
        <div className={cn(NEXIA_DATA_TABLE_ROOT, className)}>
            {onSortChange != null ? (
                <MobileSortBar columns={columns} sort={sort} onSortChange={onSortChange} />
            ) : null}
            <ul
                aria-label={caption}
                className={cn(nexiaDataTableListClass(surface), surface === "plain" && NEXIA_DATA_TABLE_PLAIN_BLEED)}
            >
                {surface === "card" ? <NexiaGlassAccentRim /> : null}
                {showLoading
                    ? skeletonKeys.map((key, index) => (
                          <li
                              key={key}
                              className={cn(
                                  surface === "plain" ? "px-4 py-3" : "px-3 py-3",
                                  index > 0 && NEXIA_DATA_TABLE_LIST_DIVIDER,
                              )}
                          >
                              <NexiaSkeletonRow />
                          </li>
                      ))
                    : rows.map((row, index) => {
                          const rowKey = getRowKey(row);
                          const expanded = expandedKeys.has(rowKey);
                          return (
                              <li key={rowKey} className={cn(index > 0 && NEXIA_DATA_TABLE_LIST_DIVIDER)}>
                                  <ListRow
                                      row={row}
                                      columns={columns}
                                      detailColumns={detailColumns}
                                      label={getRowLabel(row)}
                                      href={getRowHref?.(row)}
                                      onActivate={onRowActivate}
                                      plain={surface === "plain"}
                                      expanded={expanded}
                                      showMoreData={showMoreData}
                                      onToggleMore={() => toggleExpanded(rowKey)}
                                  />
                              </li>
                          );
                      })}
            </ul>

            <div
                className={cn(nexiaDataTablePanelClass(surface), surface === "plain" && NEXIA_DATA_TABLE_PLAIN_BLEED)}
            >
                {surface === "card" ? <NexiaGlassAccentRim /> : null}
                <div className="w-full min-w-0 overflow-x-auto">
                <table className={NEXIA_DATA_TABLE}>
                    <caption className="sr-only">{caption}</caption>
                    <thead>
                        <tr>
                            {columns.map((column) => {
                                const sortable = column.sortable === true && onSortChange != null;
                                return (
                                    <th
                                        key={column.id}
                                        scope="col"
                                        aria-sort={ariaSort(sort, column.id, sortable)}
                                        className={cn(
                                            nexiaDataTableHeadCellClass(surface),
                                            nexiaDataTablePriorityClass(column.priority),
                                        )}
                                    >
                                        {sortable ? (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className={NEXIA_DATA_TABLE_SORT_BUTTON}
                                                aria-label={`Ordenar por ${column.header}`}
                                                onClick={() =>
                                                    onSortChange(column.id, nextDirection(sort, column.id))
                                                }
                                            >
                                                {column.header}
                                                <SortIcon
                                                    active={sort?.columnId === column.id}
                                                    direction={sort?.direction}
                                                />
                                            </Button>
                                        ) : (
                                            column.header
                                        )}
                                    </th>
                                );
                            })}
                            {showMoreData ? (
                                <th scope="col" className="w-12 md:table-cell xl:hidden">
                                    <span className="sr-only">{NEXIA_DATA_TABLE_MORE_LABEL}</span>
                                </th>
                            ) : null}
                        </tr>
                    </thead>
                    <tbody className={NEXIA_DATA_TABLE_BODY}>
                        {showLoading
                            ? skeletonKeys.map((key) => (
                                  <tr key={key}>
                                      {columns.map((column) => (
                                          <td
                                              key={column.id}
                                              className={cn(
                                                  nexiaDataTableCellClass(surface),
                                                  nexiaDataTablePriorityClass(column.priority),
                                              )}
                                          >
                                              <NexiaSkeletonLine />
                                          </td>
                                      ))}
                                      {showMoreData ? <td className="md:table-cell xl:hidden" /> : null}
                                  </tr>
                              ))
                            : rows.map((row) => {
                                  const rowKey = getRowKey(row);
                                  const expanded = expandedKeys.has(rowKey);
                                  return (
                                      <React.Fragment key={rowKey}>
                                          <tr className={NEXIA_DATA_TABLE_ROW}>
                                              {columns.map((column) => (
                                                  <td
                                                      key={column.id}
                                                      className={cn(
                                                          nexiaDataTableCellClass(surface),
                                                          nexiaDataTablePriorityClass(column.priority),
                                                      )}
                                                  >
                                                      {column.id === anchorId ? (
                                                          <RowAnchor
                                                              label={getRowLabel(row)}
                                                              href={getRowHref?.(row)}
                                                              onActivate={
                                                                  onRowActivate
                                                                      ? () => onRowActivate(row)
                                                                      : undefined
                                                              }
                                                          >
                                                              {column.cell(row)}
                                                          </RowAnchor>
                                                      ) : (
                                                          column.cell(row)
                                                      )}
                                                  </td>
                                              ))}
                                              {showMoreData ? (
                                                  <td className="align-middle md:table-cell xl:hidden">
                                                      <MoreDataToggle
                                                          expanded={expanded}
                                                          onClick={() => toggleExpanded(rowKey)}
                                                      />
                                                  </td>
                                              ) : null}
                                          </tr>
                                          {showMoreData && expanded ? (
                                              <tr className={NEXIA_DATA_TABLE_DETAIL_ROW}>
                                                  <td
                                                      colSpan={columns.length + 1}
                                                      className={nexiaDataTableCellClass(surface)}
                                                  >
                                                      <MoreDataGrid row={row} columns={detailColumns} />
                                                  </td>
                                              </tr>
                                          ) : null}
                                      </React.Fragment>
                                  );
                              })}
                    </tbody>
                </table>
                </div>
            </div>

            {showRows && pagination ? pagination : null}
        </div>
    );
}