import { describe, expect, it } from "vitest";
import {
    readLoggedEffortSnapshot,
    effortPickerScaleForSnapshot,
    resolveEffortForUpsert,
    applyResolvedEffortToExecutionPayload,
} from "./athleteRunProgressEffort";
import type { AthleteRunProgressStep } from "../../types/athleteRunProgress";

describe("readLoggedEffortSnapshot", () => {
    const step = (partial: Partial<AthleteRunProgressStep>): AthleteRunProgressStep => ({
        step_key: "k1",
        status: "registered",
        kind: "execution",
        ...partial,
    });

    it("lee RIR etiquetado", () => {
        expect(
            readLoggedEffortSnapshot(
                step({ effort_character: "rir", effort_value: 2, rpe: null })
            )
        ).toEqual({ scale: "rir", value: 2 });
    });

    it("legacy unlabeled", () => {
        expect(readLoggedEffortSnapshot(step({ rpe: 7 }))).toEqual({
            scale: "legacy_unlabeled",
            value: 7,
        });
    });
});

describe("effortPickerScaleForSnapshot", () => {
    it("legacy en pauta RIR muestra picker RPE", () => {
        expect(
            effortPickerScaleForSnapshot(
                { scale: "legacy_unlabeled", value: 3 },
                "rir"
            )
        ).toBe("rpe");
    });
});

describe("resolveEffortForUpsert", () => {
    it("sin tocar conserva legacy RPE aunque la pauta sea RIR", () => {
        const resolved = resolveEffortForUpsert({
            touched: false,
            uiValue: 8,
            preserved: { scale: "legacy_unlabeled", value: 8 },
            exercise: {
                plannedLabel: "RIR 2",
                prescribedEffortCharacter: "rir",
            },
            surface: "set",
        });
        expect(resolved).toEqual({ kind: "legacy_rpe", value: 8 });
    });

    it("tocar con picker RPE guarda RPE aunque la pauta sea RIR", () => {
        const resolved = resolveEffortForUpsert({
            touched: true,
            uiValue: 7,
            preserved: { scale: "legacy_unlabeled", value: 8 },
            exercise: {
                plannedLabel: "RIR 2",
                prescribedEffortCharacter: "rir",
            },
            surface: "set",
            pickerCharacter: "rpe",
        });
        expect(resolved).toEqual({
            kind: "labeled",
            effort: { scale: "rpe", value: 7 },
        });
    });

    it("tocar y vaciar borra esfuerzo", () => {
        const resolved = resolveEffortForUpsert({
            touched: true,
            uiValue: null,
            preserved: { scale: "rir", value: 2 },
            exercise: { plannedLabel: "RIR 2", prescribedEffortCharacter: "rir" },
            surface: "set",
            pickerCharacter: "rir",
        });
        expect(resolved).toEqual({ kind: "none" });
    });

    it("legacy aplicado a payload de ejecución", () => {
        const resolved = resolveEffortForUpsert({
            touched: false,
            uiValue: 8,
            preserved: { scale: "legacy_unlabeled", value: 8 },
            exercise: { plannedLabel: "RIR 2", prescribedEffortCharacter: "rir" },
            surface: "set",
        });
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
});