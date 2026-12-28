import { describe, expect, it } from "vitest";
import {
    formatTrainerPerformedEffort,
    formatTrainerPrescribedEffort,
} from "./formatTrainerEffort";

describe("esfuerzo del entrenador", () => {
    it("el 75 % RM se dice con su escala, nunca como RPE", () => {
        expect(formatTrainerPrescribedEffort("pct_rm", 75)).toBe("75 % del máximo");
        expect(formatTrainerPrescribedEffort("pct_rm", 75)).not.toMatch(/RPE/);
    });

    it("RIR y RPE hechos llevan su escala", () => {
        expect(
            formatTrainerPerformedEffort({
                effort_character: "rir",
                effort_value: 2,
                effort_source: "athlete_reported",
            }),
        ).toBe("RIR 2");
        expect(
            formatTrainerPerformedEffort({
                effort_character: "rpe",
                effort_value: 8,
                effort_source: "athlete_reported",
            }),
        ).toBe("RPE 8");
    });

    it("lo antiguo sin escala queda marcado", () => {
        expect(
            formatTrainerPerformedEffort({
                rpe: 9,
                effort_source: "legacy_unlabeled",
            }),
        ).toBe("RPE 9. Puede que lo rellenara la app, no el atleta.");
    });
});
