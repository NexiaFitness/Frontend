/**
 * athleteRunReference.spec.ts — Punto de referencia útil en el run.
 * Contexto: una serie guardada sin kg (D-B3) sigue siendo referencia de la serie siguiente.
 * Notas de mantenimiento: no exigir peso > 0; reps, RPE o métricas timed también cuentan.
 */

import { describe, expect, it } from "vitest";
import {
    hasAthleteRunReferencePoint,
    type AthleteRunReferencePoint,
} from "./athleteRunReference";

function point(
    overrides: Partial<AthleteRunReferencePoint> = {},
): AthleteRunReferencePoint {
    return {
        source: "same_session_previous_set",
        weight_kg: null,
        reps: null,
        rpe: null,
        rounds_completed: null,
        total_seconds: null,
        performed_at: null,
        session_date_label: null,
        ...overrides,
    };
}

describe("hasAthleteRunReferencePoint", () => {
    it("acepta la serie anterior de hoy aunque el peso sea null", () => {
        expect(
            hasAthleteRunReferencePoint(
                point({
                    reps: 10,
                    session_date_label: "Hoy · Serie 1",
                }),
            ),
        ).toBe(true);
    });

    it("acepta peso registrado", () => {
        expect(hasAthleteRunReferencePoint(point({ weight_kg: 40, reps: 8 }))).toBe(
            true,
        );
    });

    it("rechaza ausencia de punto o métricas vacías", () => {
        expect(hasAthleteRunReferencePoint(null)).toBe(false);
        expect(hasAthleteRunReferencePoint(undefined)).toBe(false);
        expect(hasAthleteRunReferencePoint(point())).toBe(false);
    });
});
