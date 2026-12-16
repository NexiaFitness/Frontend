/**
 * nexiaDataTableTypes.ts — Tipos de NexiaDataTable.
 */

import type React from "react";
import type { NexiaColumnPriority } from "./dataTablePresentation";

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
    sortValue?: (row: T) => string | number;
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
    surface?: import("./dataTablePresentation").NexiaDataTableSurface;
}