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
    NEXIA_DATA_TABLE_LIST_LABELED,
    NEXIA_DATA_TABLE_LIST_LABELED_VALUE,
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
import type { NexiaDataTableColumn, NexiaSortDirection } from "./nexiaDataTableTypes";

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

function listLabeledValue(
    header: string,
    value: React.ReactNode,
    withHeader: boolean,
): React.ReactNode {
    if (!withHeader) return value;
    if (typeof value === "string" || typeof value === "number") {
        return `${header}: ${value}`;
    }
    return value;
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
    const primaryGroups: NexiaDataTableColumn<T>[][] = [];
    for (const column of primary) {
        if (column.listJoinWithPrevious === true && primaryGroups.length > 0) {
            primaryGroups[primaryGroups.length - 1].push(column);
        } else {
            primaryGroups.push([column]);
        }
    }
    const body = (
        <>
            {primaryGroups.map((group, index) => {
                const values = group.map((column) => column.cell(row));
                const joined =
                    values.every((value) => typeof value === "string" || typeof value === "number")
                        ? values.map(String).filter((value) => value.trim() !== "").join(" ")
                        : values.map((value, valueIndex) => (
                              <React.Fragment key={group[valueIndex].id}>{value}</React.Fragment>
                          ));
                return (
                    <span key={group[0].id} className={NEXIA_DATA_TABLE_LIST_PRIMARY}>
                        {listLabeledValue(group[0].header, joined, index > 0)}
                    </span>
                );
            })}
            {secondary.map((column) =>
                column.listLabel === true ? (
                    <span key={column.id} className={NEXIA_DATA_TABLE_LIST_LABELED}>
                        <span>{column.header}</span>
                        <span className={NEXIA_DATA_TABLE_LIST_LABELED_VALUE}>{column.cell(row)}</span>
                    </span>
                ) : (
                    <span key={column.id} className={NEXIA_DATA_TABLE_LIST_META}>
                        {listLabeledValue(column.header, column.cell(row), true)}
                    </span>
                ),
            )}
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