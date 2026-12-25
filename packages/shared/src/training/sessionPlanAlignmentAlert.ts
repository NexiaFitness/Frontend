/**
 * sessionPlanAlignmentAlert.ts — Decide si el detalle de sesión debe avisar de alineación con el plan.
 *
 * Contexto: el panel «Alineación con el plan» no puede usar solo training_plan_id y period_block_id.
 * Distingue plan no vigente, plan sin fases, fecha fuera de fase y sesión de programa sin fase asignada.
 * Sin React ni RTK.
 *
 * @author Frontend Team
 * @since v10.1.0
 */

import { isDateInClosedInterval, toDateOnlyString } from "./activePeriodBlock";

export type SessionPlanAlignmentAlertKind =
    | "none"
    | "plan_no_phases"
    | "outside_phase"
    | "unassigned_block";

export interface SessionPlanAlignmentPeriodBlock {
    id: number;
    start_date: string;
    end_date: string;
    is_active?: boolean;
}

export interface ResolveSessionPlanAlignmentAlertInput {
    trainingPlanId: number | null | undefined;
    periodBlockId: number | null | undefined;
    sessionDate: string | null | undefined;
    /** Plan operativo del cliente en sessionDate; null si no hay ninguno. */
    currentPlanId: number | null | undefined;
    periodBlocks: readonly SessionPlanAlignmentPeriodBlock[];
    /** False mientras faltan plan operativo o fases: no disparar el aviso genérico. */
    ready: boolean;
}

function hasAssignedPeriodBlock(periodBlockId: number | null | undefined): boolean {
    return periodBlockId != null && periodBlockId > 0;
}

function dateFallsInAnyPhase(
    sessionDate: string,
    periodBlocks: readonly SessionPlanAlignmentPeriodBlock[],
): boolean {
    const day = toDateOnlyString(sessionDate);
    if (!day) return false;
    return periodBlocks.some((block) => {
        if (block.is_active === false) return false;
        return isDateInClosedInterval(day, block.start_date, block.end_date);
    });
}

/**
 * Aviso de periodización solo si el plan ligado es el vigente en esa fecha.
 * Plan cumplido o sesión libre: none (el contexto del día ya explica el plan).
 */
export function resolveSessionPlanAlignmentAlert(
    input: ResolveSessionPlanAlignmentAlertInput,
): SessionPlanAlignmentAlertKind {
    const trainingPlanId = input.trainingPlanId ?? 0;
    if (trainingPlanId <= 0) return "none";
    if (hasAssignedPeriodBlock(input.periodBlockId)) return "none";
    if (!input.ready) return "none";

    const sessionDate = toDateOnlyString(input.sessionDate);
    if (!sessionDate) return "none";

    const currentPlanId = input.currentPlanId ?? 0;
    if (currentPlanId <= 0 || currentPlanId !== trainingPlanId) {
        return "none";
    }

    if (input.periodBlocks.length === 0) {
        return "plan_no_phases";
    }

    if (!dateFallsInAnyPhase(sessionDate, input.periodBlocks)) {
        return "outside_phase";
    }

    return "unassigned_block";
}
