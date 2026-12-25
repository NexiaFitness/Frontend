/**
 * sessionAlertsPresentation.test.ts — Copy del aviso de alineación con el plan.
 */

import { describe, expect, it } from "vitest";
import { SESSION_DAY_CONTEXT_COPY } from "@/components/sessions/sessionDayContextPresentation";
import {
    SESSION_PLAN_ALIGNMENT_ALERT_COPY,
    sessionPlanAlignmentAlertView,
} from "../sessionAlertsPresentation";

describe("sessionPlanAlignmentAlertView", () => {
    it("sesión libre o plan no vigente: sin aviso", () => {
        expect(sessionPlanAlignmentAlertView("none")).toBeNull();
    });

    it("plan vigente sin fases: misma copia que el contexto del día", () => {
        expect(sessionPlanAlignmentAlertView("plan_no_phases")).toEqual({
            title: SESSION_DAY_CONTEXT_COPY.planNoPhasesTitle,
            body: SESSION_DAY_CONTEXT_COPY.planNoPhasesBody,
        });
    });

    it("fecha fuera de fase: misma copia que el contexto del día", () => {
        expect(sessionPlanAlignmentAlertView("outside_phase")).toEqual({
            title: SESSION_DAY_CONTEXT_COPY.outsidePhaseTitle,
            body: SESSION_DAY_CONTEXT_COPY.outsidePhaseBody,
        });
    });

    it("sesión de programa sin fase asignada: copy clara para el entrenador", () => {
        expect(sessionPlanAlignmentAlertView("unassigned_block")).toEqual({
            title: SESSION_PLAN_ALIGNMENT_ALERT_COPY.unassignedBlockTitle,
            body: SESSION_PLAN_ALIGNMENT_ALERT_COPY.unassignedBlockBody,
        });
        expect(SESSION_PLAN_ALIGNMENT_ALERT_COPY.unassignedBlockTitle).toBe(
            "Sesión sin fase asignada",
        );
        expect(SESSION_PLAN_ALIGNMENT_ALERT_COPY.unassignedBlockBody).not.toMatch(
            /dominio|period_block|periodización/i,
        );
    });
});
