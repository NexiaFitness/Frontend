import { describe, expect, it } from "vitest";
import { resolveTrainingSessionStatus, trainingSessionStatusLabel } from "./trainingSessionStatus";

describe("trainingSessionStatus", () => {
    it("una planificada sin registros es Planificada", () => {
        expect(trainingSessionStatusLabel({ status: "planned" })).toBe("Planificada");
    });

    it("una planificada con registros del atleta es Empezada", () => {
        expect(trainingSessionStatusLabel({ status: "planned", hasAthleteRecords: true })).toBe("Empezada");
        expect(trainingSessionStatusLabel({ status: "planned", actual_volume: 0.83 })).toBe("Empezada");
        expect(trainingSessionStatusLabel({ status: "in_progress" })).toBe("Empezada");
        expect(trainingSessionStatusLabel({ status: "planned", has_started: true })).toBe("Empezada");
        expect(trainingSessionStatusLabel({ status: "planned", has_started: false })).toBe("Planificada");
        expect(trainingSessionStatusLabel({ status: "completed", has_started: true })).toBe("Completada");
    });

    it("una cerrada no cambia por tener registros", () => {
        expect(resolveTrainingSessionStatus({ status: "completed", hasAthleteRecords: true })).toBe("completed");
        expect(resolveTrainingSessionStatus({ status: "skipped", actual_volume: 2 })).toBe("skipped");
        expect(resolveTrainingSessionStatus({ status: "cancelled" })).toBe("cancelled");
    });

    it("un estado desconocido no se enseña en código", () => {
        expect(trainingSessionStatusLabel({ status: "foo" })).toBe("Planificada");
    });
});
