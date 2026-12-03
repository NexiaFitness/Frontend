/**
 * orgPortalRoster.ts — Filtro, orden y página de los listados del portal.
 * Contexto: F1-P5b. El listado llega entero; la barra es controlada y la
 * página parte ese resultado. El filtro de cada pantalla vive junto a sus datos.
 * Notas de mantenimiento: el tamaño de página es el de la vista de clientes.
 * @author Frontend Team
 * @since 2026-12-02
 */

export const ORG_PORTAL_PAGE_SIZE = 25;

export interface OrgSort {
    columnId: string;
    direction: "asc" | "desc";
}

export function sortByColumn<T>(
    rows: T[],
    sort: OrgSort | null,
    read: (row: T, columnId: string) => string | number,
): T[] {
    if (sort == null) return rows;
    const direction = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((left, right) => {
        const a = read(left, sort.columnId);
        const b = read(right, sort.columnId);
        if (typeof a === "number" && typeof b === "number") return (a - b) * direction;
        return String(a).localeCompare(String(b), "es") * direction;
    });
}

export function slicePage<T>(rows: T[], page: number, pageSize = ORG_PORTAL_PAGE_SIZE) {
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
    const current = Math.min(Math.max(page, 1), totalPages);
    const start = (current - 1) * pageSize;
    return {
        rows: rows.slice(start, start + pageSize),
        page: current,
        totalPages,
        total: rows.length,
    };
}
