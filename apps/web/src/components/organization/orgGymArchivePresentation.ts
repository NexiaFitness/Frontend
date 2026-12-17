/**
 * orgGymArchivePresentation.ts — Reglas y copy de archivar centro (C4 / C4.1).
 */

import type { OrgGymSummary } from "@nexia/shared";

export type OrgGymArchiveModalMode = "confirm" | "blocked";

export const ORG_GYM_ARCHIVE_BLOCKED_TITLE = "Aún no se puede archivar";

export const ORG_GYM_ARCHIVE_BLOCKED_OK = "Entendido";

export const ORG_GYM_ARCHIVE_BLOCKED_CLIENTS_CTA = "Ver clientes de este centro";

export function orgGymArchiveBlockedBody(clientCount: number): string {
    const n = clientCount === 1 ? "1 cliente activo" : `${clientCount} clientes activos`;
    return `Este centro tiene ${n}. Reasígnalos a otra sede de la empresa desde Clientes y vuelve cuando la lista esté vacía.`;
}

/** Más de una sede activa y no es la sede por defecto de la empresa. */
export function showOrgGymArchiveAction(
    gym: OrgGymSummary,
    activeGymCount: number,
): boolean {
    return activeGymCount > 1 && !gym.is_default;
}

export function orgGymArchiveModalMode(gym: OrgGymSummary): OrgGymArchiveModalMode {
    return gym.client_count > 0 ? "blocked" : "confirm";
}