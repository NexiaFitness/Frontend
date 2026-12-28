import { describe, expect, it } from "vitest";
import { readLoggedEffortValue } from "./athleteRunProgressEffort";
import type { AthleteRunProgressStep } from "../../types/athleteRunProgress";

describe("readLoggedEffortValue", () => {
    const step = (partial: Partial<AthleteRunProgressStep>): AthleteRunProgressStep => ({
        step_key: "k1",
        status: "registered",
        kind: "execution",
        ...partial,
    });

    it("lee RIR desde effort_value aunque rpe venga null", () => {
        expect(
            readLoggedEffortValue(
                step({ effort_character: "rir", effort_value: 2, rpe: null })
            )
        ).toBe(2);
    });

    it("lee RPE etiquetado desde effort_value", () => {
        expect(
            readLoggedEffortValue(
                step({ effort_character: "rpe", effort_value: 8, rpe: 8 })
            )
        ).toBe(8);
    });

    it("legacy unlabeled usa rpe", () => {
        expect(readLoggedEffortValue(step({ rpe: 7 }))).toBe(7);
    });
});