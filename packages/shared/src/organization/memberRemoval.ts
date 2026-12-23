/**
 * memberRemoval.ts — Destino al quitar a quien lleva clientes.
 * Contexto: F1-P4. En el mismo acto se reasignan todos o se dejan
 * sin responsable. Quien no cubre alguna sede de esos clientes no vale.
 * Notas de mantenimiento: la misma sede que coversClientGym.
 * Dejar de entrenar usa el mismo motivo de sede y otro texto para uno mismo.
 * @author Frontend Team
 * @since 2026-12-04
 */

import { coversClientGym, RESPONSIBLE_OTHER_SITE, type ResponsibleSeat } from "./responsibleSeat";

export const REMOVAL_SELF = "Es quien se quita.";

export const COACHING_STOP_SELF = "Es quien deja de entrenar.";

export interface MemberRemovalPreview {
    clientCount: number;
    /** Quiénes son: sus citas pasan con ellos. */
    clientIds: number[];
    homeGymIds: (number | null)[];
    gymsWithoutCenterLead: string[];
}

export interface MemberRemovalActor {
    userId: number | null;
    role: string | null;
    accessAllGyms: boolean;
    gymIds: readonly number[];
}

export interface MemberRemovalTarget {
    userId: number | null;
    role: "org_owner" | "org_manager" | "trainer";
    accessAllGyms: boolean;
    gymIds: readonly number[];
}

/** Same centers the removal API accepts. The button uses this, not the viewer's role alone. */
export function memberCanBeRemoved(
    actor: MemberRemovalActor,
    target: MemberRemovalTarget,
    soleGymId: number | null,
): boolean {
    if (actor.role !== "org_owner" && actor.role !== "org_manager") return false;
    if (target.userId == null || actor.userId == null || target.userId === actor.userId) return false;
    if (actor.role === "org_manager" && target.role === "org_owner") return false;
    if (actor.role === "org_owner" || actor.accessAllGyms) return true;
    if (target.accessAllGyms) return false;
    const covered =
        target.gymIds.length > 0 ? target.gymIds : soleGymId == null ? [] : [soleGymId];
    if (covered.length === 0) return false;
    return covered.every((gymId) => actor.gymIds.includes(gymId));
}

export function removalDestinationReason(
    seat: ResponsibleSeat,
    homeGymIds: readonly (number | null)[],
    soleGymId: number | null,
    removedTrainerId: number,
    selfReason: string = REMOVAL_SELF,
): string | null {
    if (seat.trainerId === removedTrainerId) return selfReason;
    const misses = homeGymIds.some((homeGymId) => !coversClientGym(seat, homeGymId, soleGymId));
    return misses ? RESPONSIBLE_OTHER_SITE : null;
}

export function parseMemberRemovalPreview(data: unknown): MemberRemovalPreview | null {
    if (typeof data !== "object" || data === null) return null;
    const row = data as Record<string, unknown>;
    if (typeof row.client_count !== "number" || !Number.isInteger(row.client_count)) return null;
    if (!Array.isArray(row.home_gym_ids) || !Array.isArray(row.gyms_without_center_lead)) return null;
    if (!Array.isArray(row.client_ids)) return null;
    const clientIds = row.client_ids.filter((id): id is number => Number.isInteger(id));
    if (clientIds.length !== row.client_ids.length) return null;
    const homeGymIds: (number | null)[] = [];
    for (const gymId of row.home_gym_ids) {
        if (gymId == null) {
            homeGymIds.push(null);
            continue;
        }
        if (typeof gymId !== "number" || !Number.isInteger(gymId)) return null;
        homeGymIds.push(gymId);
    }
    const gymsWithoutCenterLead: string[] = [];
    for (const name of row.gyms_without_center_lead) {
        if (typeof name !== "string") return null;
        gymsWithoutCenterLead.push(name);
    }
    return { clientCount: row.client_count, clientIds, homeGymIds, gymsWithoutCenterLead };
}
