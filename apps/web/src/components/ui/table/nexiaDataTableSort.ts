/**
 * nexiaDataTableSort.ts — Orden, ancla y columnas de detalle de NexiaDataTable.
 * Contexto: la tabla y el directorio de centros reutilizan estas funciones.
 * Notas de mantenimiento: sortNexiaDataTableRows solo vale con todas las filas en memoria.
 * @author Frontend Team
 * @since 2026-12-21
 */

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
