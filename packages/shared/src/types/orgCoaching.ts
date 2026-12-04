/**
 * orgCoaching.ts — Activar el entrenamiento en una empresa, o dejar pasar la oferta.
 * Contexto: POST /organizations/{id}/coaching, POST …/coaching-offer/dismiss
 * y POST …/coaching/stop. El puesto no cambia.
 * Notas de mantenimiento: no cambia el puesto. La ficha sigue donde nació.
 * @author Frontend
 * @since 2026-12-03
 */

export interface CoachingContext {
    organization_id: number;
    coaches_clients: boolean;
    coaching_offer_dismissed: boolean;
    has_own_clients: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function parseCoachingContext(data: unknown): CoachingContext | null {
    if (!isRecord(data)) return null;
    if (
        typeof data.organization_id !== "number" ||
        !Number.isInteger(data.organization_id) ||
        data.organization_id <= 0
    ) {
        return null;
    }
    if (typeof data.coaches_clients !== "boolean") return null;
    if (typeof data.coaching_offer_dismissed !== "boolean") return null;
    if (typeof data.has_own_clients !== "boolean") return null;
    return {
        organization_id: data.organization_id,
        coaches_clients: data.coaches_clients,
        coaching_offer_dismissed: data.coaching_offer_dismissed,
        has_own_clients: data.has_own_clients,
    };
}
