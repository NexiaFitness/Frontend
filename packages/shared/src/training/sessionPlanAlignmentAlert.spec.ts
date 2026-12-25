/**
 * sessionPlanAlignmentAlert.spec.ts — Aviso de alineación de sesión con el plan.
 *
 * @author Frontend Team
 * @since v10.1.0
 */

import { describe, expect, it } from "vitest";
import { resolveSessionPlanAlignmentAlert } from "./sessionPlanAlignmentAlert";
import type { PlanPeriodBlock } from "../types/planningCargas";

function block(
    partial: Pick<PlanPeriodBlock, "id" | "start_date" | "end_date">,
): Pick<PlanPeriodBlock, "id" | "start_date" | "end_date" | "is_active"> {
    return { ...partial, is_active: true };
}

const PHASES = [
    block({ id: 1, start_date: "2026-11-02", end_date: "2026-11-15" }),
    block({ id: 2, start_date: "2026-11-16", end_date: "2026-11-29" }),
];

describe("resolveSessionPlanAlignmentAlert", () => {
    it("sesión libre: no avisa", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: null,
                periodBlockId: null,
                sessionDate: "2026-12-02",
                currentPlanId: null,
                periodBlocks: [],
                ready: true,
            }),
        ).toBe("none");
    });

    it("sesión con fase asignada: no avisa", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 653,
                periodBlockId: 115,
                sessionDate: "2026-12-08",
                currentPlanId: 653,
                periodBlocks: PHASES,
                ready: true,
            }),
        ).toBe("none");
    });

    it("plan ligado que ya no cubre la fecha: no avisa de fases", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 652,
                periodBlockId: null,
                sessionDate: "2026-09-04",
                currentPlanId: null,
                periodBlocks: [],
                ready: true,
            }),
        ).toBe("none");
    });

    it("sesión ligada a un plan cumplido mientras otro plan cubre la fecha: no avisa de fases", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 653,
                periodBlockId: null,
                sessionDate: "2026-12-15",
                currentPlanId: 657,
                periodBlocks: PHASES,
                ready: true,
            }),
        ).toBe("none");
    });

    it("plan vigente sin fases: avisa de plan sin fases", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 657,
                periodBlockId: null,
                sessionDate: "2026-12-25",
                currentPlanId: 657,
                periodBlocks: [],
                ready: true,
            }),
        ).toBe("plan_no_phases");
    });

    it("plan vigente y fecha fuera de toda fase: avisa fuera de fase", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 653,
                periodBlockId: null,
                sessionDate: "2026-12-15",
                currentPlanId: 653,
                periodBlocks: PHASES,
                ready: true,
            }),
        ).toBe("outside_phase");
    });

    it("plan vigente, fecha dentro de una fase y sesión sin bloque: avisa sin fase asignada", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 653,
                periodBlockId: null,
                sessionDate: "2026-11-20",
                currentPlanId: 653,
                periodBlocks: PHASES,
                ready: true,
            }),
        ).toBe("unassigned_block");
    });

    it("mientras faltan datos: no dispara el aviso genérico", () => {
        expect(
            resolveSessionPlanAlignmentAlert({
                trainingPlanId: 657,
                periodBlockId: null,
                sessionDate: "2026-12-25",
                currentPlanId: 657,
                periodBlocks: [],
                ready: false,
            }),
        ).toBe("none");
    });
});
