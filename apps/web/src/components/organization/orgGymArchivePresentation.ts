/**
 * orgGymArchivePresentation.ts — Reglas y copy de archivar centro (C4 / C4.1).
 */

import type { OrgGymSummary } from "@nexia/shared";

export type OrgGymArchiveModalMode = "confirm" | "blocked";

export const ORG_GYM_ARCHIVE_ROSTER_FAILED = "No se pudieron leer los clientes de este centro. Vuelve a intentarlo.";

export function orgGymArchiveBlockedBody(clientCount: number): string {
    return clientCount === 1
        ? "Tiene 1 cliente. Para archivarlo, pásalo antes a otro centro."
        : `Tiene ${clientCount} clientes. Para archivarlo, pásalos antes a otro centro.`;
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
