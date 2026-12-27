import { describe, expect, it } from "vitest";
import { resolveSessionOutcome } from "./sessionOutcome";

const summary = {
    session_status: "completed",
    has_athlete_records: true,
    completed_units: 8,
    planned_units: 12,
    completion_units_label: "sets" as const,
    reported_effort: 7,
};

describe("resolveSessionOutcome", () => {
    it("dice las series hechas de las previstas y el esfuerzo del atleta", () => {
        expect(resolveSessionOutcome(summary)).toEqual({
            completed: "Completado: 8 de 12 series",
            effort: "Esfuerzo del atleta: 7 de 10",
        });
    });

    it("sin esfuerzo no se inventa ninguno", () => {
        expect(resolveSessionOutcome({ ...summary, reported_effort: null })?.effort).toBe(
            "Esfuerzo del atleta: Sin dato",
        );
    });

    it("cuenta una sesión empezada y calla si nadie la ha tocado", () => {
        const planned = { ...summary, session_status: "planned", completed_units: 3 };
        expect(resolveSessionOutcome(planned)?.completed).toBe("Completado: 3 de 12 series");
        expect(resolveSessionOutcome({ ...planned, has_athlete_records: false })).toBeNull();
        expect(resolveSessionOutcome(undefined)).toBeNull();
    });
});
