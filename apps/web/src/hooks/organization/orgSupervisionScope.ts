/**
 * orgSupervisionScope.ts — Argumento RTK para lecturas de supervisión con centro opcional.
 */

import type { OrgSupervisionQuery } from "@nexia/shared";

export function orgSupervisionQuery(
    orgId: number,
    gymId: number | null,
): OrgSupervisionQuery {
    if (gymId == null) return orgId;
    return { orgId, gymId };
}