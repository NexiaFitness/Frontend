/**
 * trainingPlanLifecycle.spec.ts — Etiqueta del plan según su estado y su fecha de inicio.
 */

import { describe, expect, it } from "vitest";
import {
    resolveTrainingPlanDisplayBadge,
    TRAINING_PLAN_STATUS_OPTIONS,
    trainingPlanUpcomingStart,
} from "./trainingPlanLifecycle";

const TODAY = "2026-12-27";

describe("resolveTrainingPlanDisplayBadge", () => {
    it("un plan comprometido que empieza mañana dice cuándo empieza, no «Activo»", () => {
        const plan = { status: "active", lifecycle_status: "operational", start_date: "2026-12-28" };
        expect(resolveTrainingPlanDisplayBadge(plan, TODAY)).toEqual({
            key: "future",
            label: "Empieza el 28 dic",
        });
    });

    it("desde el primer día es «Activo», venga o no lifecycle_status", () => {
        const plan = { status: "active", start_date: TODAY };
        expect(resolveTrainingPlanDisplayBadge(plan, TODAY).label).toBe("Activo");
        expect(
            resolveTrainingPlanDisplayBadge({ ...plan, lifecycle_status: "operational" }, TODAY).label,
        ).toBe("Activo");
    });

    it("un plan pausado o cancelado no anuncia inicio", () => {
        const start_date = "2027-01-10";
        expect(trainingPlanUpcomingStart({ status: "paused", start_date }, TODAY)).toBeNull();
        expect(
            resolveTrainingPlanDisplayBadge({ status: "cancelled", start_date }, TODAY).label,
        ).toBe("Cancelado");
    });
});

describe("TRAINING_PLAN_STATUS_OPTIONS", () => {
    it("ofrece los mismos textos que enseña el badge", () => {
        expect(TRAINING_PLAN_STATUS_OPTIONS.map(({ label }) => label)).toEqual([
            "Activo",
            "Completado",
            "Pausado",
            "Cancelado",
        ]);
        for (const { value, label } of TRAINING_PLAN_STATUS_OPTIONS) {
            expect(resolveTrainingPlanDisplayBadge({ status: value }).label).toBe(label);
        }
    });
});
