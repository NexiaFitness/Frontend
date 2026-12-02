/**
 * orgPortalRoster.ts — Filtro, orden y página de los listados del portal.
 * Contexto: F1-P5b. El listado llega entero; la barra es controlada y la
 * página parte ese resultado. Con una sola sede no se filtra por sede.
 * Notas de mantenimiento: el tamaño de página es el de la vista de clientes.
 * @author Frontend Team
 * @since 2026-12-02
 */

import type { OrgClientOut, OrgTrainerActivityOut } from "@nexia/shared";

export const ORG_PORTAL_PAGE_SIZE = 25;

export interface OrgSort {
    columnId: string;
    direction: "asc" | "desc";
}

export function filterOrgClients(
    clients: OrgClientOut[],
    query: string,
    siteId: string,
    showSite: boolean,
): OrgClientOut[] {
    const needle = query.trim().toLowerCase();
    return clients.filter((client) => {
        if (showSite && siteId.length > 0 && String(client.home_gym_id ?? "") !== siteId) return false;
        if (needle.length === 0) return true;
        const haystack = `${client.nombre} ${client.apellidos} ${client.mail}`.toLowerCase();
        return haystack.includes(needle);
    });
}

export function filterOrgTrainers(trainers: OrgTrainerActivityOut[], query: string): OrgTrainerActivityOut[] {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) return trainers;
    return trainers.filter((trainer) =>
        `${trainer.nombre} ${trainer.apellidos}`.toLowerCase().includes(needle),
    );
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
