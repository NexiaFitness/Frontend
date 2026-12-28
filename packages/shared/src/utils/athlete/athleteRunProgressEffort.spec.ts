import { describe, expect, it } from "vitest";
import {
    readLoggedEffortSnapshot,
    readLoggedEffortValue,
    resolveEffortForUpsert,
    applyResolvedEffortToExecutionPayload,
} from "./athleteRunProgressEffort";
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

describe("resolveEffortForUpsert", () => {
    it("sin tocar conserva legacy RPE aunque la pauta sea RIR", () => {
        const resolved = resolveEffortForUpsert({
            touched: false,
            uiValue: 8,
            preserved: readLoggedEffortSnapshot({
                step_key: "s",
                status: "registered",
                kind: "execution",
                rpe: 8,
            }),
            exercise: {
                plannedLabel: "RIR 2",
                prescribedEffortCharacter: "rir",
            },
            surface: "set",
        });
        expect(resolved).toEqual({ kind: "legacy_rpe", value: 8 });
        const payload = applyResolvedEffortToExecutionPayload(
            {
                training_session_id: 1,
                step_key: "s",
                exercise_id: 1,
                set_index: 1,
                set_label: "S1",
                input_mode: "weight_reps",
                source: "run_live",
            },
            resolved
        );
        expect(payload.rpe).toBe(8);
        expect(payload.effort_character).toBeUndefined();
    });

    it("tocar y vaciar borra esfuerzo", () => {
        const resolved = resolveEffortForUpsert({
            touched: true,
            uiValue: null,
            preserved: readLoggedEffortSnapshot({
                step_key: "s",
                status: "registered",
                kind: "execution",
                effort_character: "rir",
                effort_value: 2,
            }),
            exercise: { plannedLabel: "RIR 2", prescribedEffortCharacter: "rir" },
            surface: "set",
        });
        expect(resolved).toEqual({ kind: "none" });
    });
});