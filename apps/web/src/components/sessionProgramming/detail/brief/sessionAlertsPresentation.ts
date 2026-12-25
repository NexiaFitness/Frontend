/**
 * sessionAlertsPresentation.ts — Copy del aviso de alineación con el plan en detalle de sesión.
 *
 * Contexto: el panel «Alineación con el plan» reutiliza la copia del contexto del día
 * cuando el plan sigue vigente, y no repite «Plan no vigente en esta fecha».
 *
 * @author Frontend Team
 * @since v10.1.0
 */

import type { SessionPlanAlignmentAlertKind } from "@nexia/shared";
import { SESSION_DAY_CONTEXT_COPY } from "@/components/sessions/sessionDayContextPresentation";

export const SESSION_PLAN_ALIGNMENT_ALERT_COPY = {
    unassignedBlockTitle: "Sesión sin fase asignada",
    unassignedBlockBody:
        "Esta fecha sí tiene una fase en el plan, pero la sesión no está ligada a ella.",
} as const;

export interface SessionPlanAlignmentAlertView {
    title: string;
    body: string;
}

export function sessionPlanAlignmentAlertView(
    kind: SessionPlanAlignmentAlertKind,
): SessionPlanAlignmentAlertView | null {
    if (kind === "plan_no_phases") {
        return {
            title: SESSION_DAY_CONTEXT_COPY.planNoPhasesTitle,
            body: SESSION_DAY_CONTEXT_COPY.planNoPhasesBody,
        };
    }
    if (kind === "outside_phase") {
        return {
            title: SESSION_DAY_CONTEXT_COPY.outsidePhaseTitle,
            body: SESSION_DAY_CONTEXT_COPY.outsidePhaseBody,
        };
    }
    if (kind === "unassigned_block") {
        return {
            title: SESSION_PLAN_ALIGNMENT_ALERT_COPY.unassignedBlockTitle,
            body: SESSION_PLAN_ALIGNMENT_ALERT_COPY.unassignedBlockBody,
        };
    }
    return null;
}
