/**
 * nexiaDataTableParts.tsx — Filas, anclas y desplegable «Más datos».
 */

import React from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import {
    NEXIA_DATA_TABLE_DETAIL_GRID,
    NEXIA_DATA_TABLE_DETAIL_LABEL,
    NEXIA_DATA_TABLE_DETAIL_VALUE,
    NEXIA_DATA_TABLE_LIST_EXPANDED,
    NEXIA_DATA_TABLE_LIST_LINK,
    NEXIA_DATA_TABLE_LIST_LINK_PLAIN,
    NEXIA_DATA_TABLE_LIST_MAIN,
    NEXIA_DATA_TABLE_LIST_META,
    NEXIA_DATA_TABLE_LIST_PRIMARY,
    NEXIA_DATA_TABLE_LIST_ROW,
    NEXIA_DATA_TABLE_MORE_LABEL,
    NEXIA_DATA_TABLE_MORE_TOGGLE,
    NEXIA_DATA_TABLE_ROW_BUTTON,
    NEXIA_DATA_TABLE_ROW_LINK,
} from "./dataTablePresentation";
import type { NexiaDataTableColumn, NexiaDataTableSort, NexiaSortDirection } from "./nexiaDataTableTypes";

export function nextDirection(
    sort: NexiaDataTableSort | null | undefined,
    columnId: string,
): NexiaSortDirection {
    if (sort?.columnId === columnId && sort.direction === "asc") return "desc";
    return "asc";
}

export function anchorColumnId<T>(columns: NexiaDataTableColumn<T>[]): string | undefined {
    const primary = columns.find((column) => column.priority === 1);
    return (primary ?? columns[0])?.id;
}

export function tertiaryColumns<T>(columns: NexiaDataTableColumn<T>[]): NexiaDataTableColumn<T>[] {
    return columns.filter((column) => column.priority === 3);
}

export function ariaSort(
    sort: NexiaDataTableSort | null | undefined,
    columnId: string,
    sortable: boolean,
): "ascending" | "descending" | "none" | undefined {
    if (!sortable) return undefined;
    if (sort?.columnId !== columnId) return "none";
    return sort.direction === "asc" ? "ascending" : "descending";
}

function compareSortableValues(left: string | number, right: string | number): number {
    if (typeof left === "number" && typeof right === "number") return left - right;
    return String(left).localeCompare(String(right), "es");
}

/**
 * Ordenación en cliente cuando la tabla tiene **todas** las filas en memoria (p. ej. directorio
 * Centros). Si la tabla está paginada por el servidor, no usar esto: el orden debe ir en la API.
 */
export function sortNexiaDataTableRows<T>(
    rows: readonly T[],
    columns: readonly NexiaDataTableColumn<T>[],
    sort: NexiaDataTableSort | null | undefined,
): T[] {
    if (sort == null) return [...rows];
    const column = columns.find((entry) => entry.id === sort.columnId);
    const sortValue = column?.sortValue;
    if (sortValue == null) return [...rows];
    const sorted = [...rows];
    sorted.sort((left, right) => {
        const cmp = compareSortableValues(sortValue(left), sortValue(right));
        return sort.direction === "asc" ? cmp : -cmp;
    });
    return sorted;
}

export function SortIcon({ active, direction }: { active: boolean; direction?: NexiaSortDirection }) {
    if (!active || direction == null) return <ChevronsUpDown aria-hidden="true" />;
    if (direction === "asc") return <ArrowUp aria-hidden="true" />;
    return <ArrowDown aria-hidden="true" />;
}

export function MoreDataToggle({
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

export function MoreDataGrid<T>({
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

export function RowAnchor({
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

export function ListRow<T>({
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
                className={cn(linkClass, NEXIA_DATA_TABLE_LIST_MAIN, "h-auto hover:bg-primary/10")}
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