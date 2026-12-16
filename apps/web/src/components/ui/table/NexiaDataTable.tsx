/**
 * NexiaDataTable.tsx — Tabla con prioridad de columnas, lista en móvil y ordenación.
 * Contexto: F1-UI0. P5b la usa en Clientes y Equipo. La paginación y el estado de error entran por props: el error de consulta sigue siendo ResourceQueryState, en la pantalla.
 * Notas de mantenimiento: por debajo de md se pinta una lista; desde md, una tabla real. Las dos están en el DOM y el CSS oculta una. Si hay href, la fila es un Link; si hay onRowActivate, un botón. El href gana cuando llegan los dos. La columna ancla del enlace es la primera de prioridad 1. `surface="plain"` no añade cristal: la tarjeta la pone quien envuelve la tabla. Prioridad 3: desplegable «Más datos» en tablet y móvil (guía 07 §4.1).
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NexiaSkeletonLine, NexiaSkeletonRow } from "@/components/ui/skeleton";
import {
    NEXIA_DATA_TABLE,
    NEXIA_DATA_TABLE_BODY,
    NEXIA_DATA_TABLE_DETAIL_GRID,
    NEXIA_DATA_TABLE_DETAIL_LABEL,
    NEXIA_DATA_TABLE_DETAIL_ROW,
    NEXIA_DATA_TABLE_DETAIL_VALUE,
    NEXIA_DATA_TABLE_LIST_DIVIDER,
    NEXIA_DATA_TABLE_LIST_EXPANDED,
    NEXIA_DATA_TABLE_LIST_LINK,
    NEXIA_DATA_TABLE_LIST_LINK_PLAIN,
    NEXIA_DATA_TABLE_LIST_MAIN,
    NEXIA_DATA_TABLE_LIST_META,
    NEXIA_DATA_TABLE_LIST_PRIMARY,
    NEXIA_DATA_TABLE_LIST_ROW,
    NEXIA_DATA_TABLE_MORE_LABEL,
    NEXIA_DATA_TABLE_MORE_TOGGLE,
    NEXIA_DATA_TABLE_PLAIN_BLEED,
    NEXIA_DATA_TABLE_ROOT,
    nexiaDataTableCellClass,
    nexiaDataTableHeadCellClass,
    nexiaDataTableListClass,
    nexiaDataTablePanelClass,
    type NexiaDataTableSurface,
    NEXIA_DATA_TABLE_ROW,
    NEXIA_DATA_TABLE_ROW_BUTTON,
    NEXIA_DATA_TABLE_ROW_LINK,
    NEXIA_DATA_TABLE_SORT_BUTTON,
    nexiaDataTablePriorityClass,
    type NexiaColumnPriority,
} from "./dataTablePresentation";

export type NexiaSortDirection = "asc" | "desc";

export interface NexiaDataTableSort {
    columnId: string;
    direction: NexiaSortDirection;
}

export interface NexiaDataTableColumn<T> {
    id: string;
    header: string;
    priority: NexiaColumnPriority;
    sortable?: boolean;
    cell: (row: T) => React.ReactNode;
}

export type NexiaDataTableStatus = "ready" | "loading" | "empty" | "error";

export interface NexiaDataTableProps<T> {
    caption: string;
    columns: NexiaDataTableColumn<T>[];
    rows: T[];
    getRowKey: (row: T) => string;
    getRowLabel: (row: T) => string;
    getRowHref?: (row: T) => string;
    onRowActivate?: (row: T) => void;
    sort?: NexiaDataTableSort | null;
    onSortChange?: (columnId: string, direction: NexiaSortDirection) => void;
    status?: NexiaDataTableStatus;
    empty?: React.ReactNode;
    error?: React.ReactNode;
    loadingRowCount?: number;
    pagination?: React.ReactNode;
    className?: string;
    surface?: NexiaDataTableSurface;
}

function nextDirection(
    sort: NexiaDataTableSort | null | undefined,
    columnId: string,
): NexiaSortDirection {
    if (sort?.columnId === columnId && sort.direction === "asc") return "desc";
    return "asc";
}

function anchorColumnId<T>(columns: NexiaDataTableColumn<T>[]): string | undefined {
    const primary = columns.find((column) => column.priority === 1);
    return (primary ?? columns[0])?.id;
}

function tertiaryColumns<T>(columns: NexiaDataTableColumn<T>[]): NexiaDataTableColumn<T>[] {
    return columns.filter((column) => column.priority === 3);
}

function ariaSort(
    sort: NexiaDataTableSort | null | undefined,
    columnId: string,
    sortable: boolean,
): "ascending" | "descending" | "none" | undefined {
    if (!sortable) return undefined;
    if (sort?.columnId !== columnId) return "none";
    return sort.direction === "asc" ? "ascending" : "descending";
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

            {showRows && pagination ? pagination : null}
        </div>
    );
}

function MoreDataToggle({
    expanded,
    onClick,
}: {
    expanded: boolean;
    onClick: () => void;
}) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className={NEXIA_DATA_TABLE_MORE_TOGGLE}
            aria-expanded={expanded}
            aria-label={NEXIA_DATA_TABLE_MORE_LABEL}
            onClick={(event) => {
                event.stopPropagation();
                onClick();
            }}
        >
            <ChevronDown
                aria-hidden="true"
                className={cn(
                    "size-4 motion-reduce:transition-none motion-safe:transition-transform motion-safe:duration-200",
                    expanded && "rotate-180",
                )}
            />
        </Button>
    );
}

function MoreDataGrid<T>({
    row,
    columns,
}: {
    row: T;
    columns: NexiaDataTableColumn<T>[];
}) {
    return (
        <dl className={NEXIA_DATA_TABLE_DETAIL_GRID}>
            {columns.map((column) => (
                <React.Fragment key={column.id}>
                    <dt className={NEXIA_DATA_TABLE_DETAIL_LABEL}>{column.header}</dt>
                    <dd className={NEXIA_DATA_TABLE_DETAIL_VALUE}>{column.cell(row)}</dd>
                </React.Fragment>
            ))}
        </dl>
    );
}

function SortIcon({ active, direction }: { active: boolean; direction?: NexiaSortDirection }) {
    if (!active || direction == null) return <ChevronsUpDown aria-hidden="true" />;
    if (direction === "asc") return <ArrowUp aria-hidden="true" />;
    return <ArrowDown aria-hidden="true" />;
}

function RowAnchor({
    label,
    href,
    onActivate,
    children,
}: {
    label: string;
    href?: string;
    onActivate?: () => void;
    children: React.ReactNode;
}) {
    if (href) {
        return (
            <Link to={href} aria-label={label} className={NEXIA_DATA_TABLE_ROW_LINK}>
                {children}
            </Link>
        );
    }
    if (onActivate) {
        return (
            <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={label}
                className={NEXIA_DATA_TABLE_ROW_BUTTON}
                onClick={onActivate}
            >
                {children}
            </Button>
        );
    }
    return <>{children}</>;
}

function ListRow<T>({
    row,
    columns,
    detailColumns,
    label,
    href,
    onActivate,
    plain,
    expanded,
    showMoreData,
    onToggleMore,
}: {
    row: T;
    columns: NexiaDataTableColumn<T>[];
    detailColumns: NexiaDataTableColumn<T>[];
    label: string;
    href?: string;
    onActivate?: (row: T) => void;
    plain: boolean;
    expanded: boolean;
    showMoreData: boolean;
    onToggleMore: () => void;
}) {
    const primary = columns.filter((column) => column.priority === 1);
    const secondary = columns.filter((column) => column.priority === 2);
    const body = (
        <>
            {primary.map((column) => (
                <span key={column.id} className={NEXIA_DATA_TABLE_LIST_PRIMARY}>
                    {column.cell(row)}
                </span>
            ))}
            {secondary.map((column) => (
                <span key={column.id} className={NEXIA_DATA_TABLE_LIST_META}>
                    {column.cell(row)}
                </span>
            ))}
        </>
    );

    const linkClass = plain ? NEXIA_DATA_TABLE_LIST_LINK_PLAIN : NEXIA_DATA_TABLE_LIST_LINK;

    const main =
        href != null ? (
            <Link to={href} aria-label={label} className={cn(linkClass, NEXIA_DATA_TABLE_LIST_MAIN)}>
                {body}
            </Link>
        ) : onActivate != null ? (
            <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={label}
                className={cn(
                    linkClass,
                    NEXIA_DATA_TABLE_LIST_MAIN,
                    "h-auto hover:bg-primary/10",
                )}
                onClick={() => onActivate(row)}
            >
                {body}
            </Button>
        ) : (
            <div className={cn(plain ? "px-4 py-3" : "px-3 py-3", NEXIA_DATA_TABLE_LIST_MAIN)}>{body}</div>
        );

    return (
        <>
            <div className={NEXIA_DATA_TABLE_LIST_ROW}>
                {main}
                {showMoreData ? <MoreDataToggle expanded={expanded} onClick={onToggleMore} /> : null}
            </div>
            {showMoreData && expanded ? (
                <div className={NEXIA_DATA_TABLE_LIST_EXPANDED}>
                    <MoreDataGrid row={row} columns={detailColumns} />
                </div>
            ) : null}
        </>
    );
}