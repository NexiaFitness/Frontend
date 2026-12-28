/**
 * athleteRunEffortFields.spec.ts — Una sola regla de escala (pantalla = guardado).
 */

import { describe, expect, it } from "vitest";
import {
    applyRunEffortToExecutionPayload,
    buildRunLoggedEffort,
    resolveRunEffortScale,
} from "./athleteRunEffortFields";

describe("resolveRunEffortScale", () => {
    it("serie sin pauta: RIR", () => {
        expect(resolveRunEffortScale({ prescribedCharacter: null, surface: "set" })).toBe(
            "rir"
        );
    });

    it("bloque timed sin pauta: RPE", () => {
        expect(
            resolveRunEffortScale({ prescribedCharacter: null, surface: "timed_block" })
        ).toBe("rpe");
    });

    it("respeta pauta RIR o RPE en serie y bloque", () => {
        expect(resolveRunEffortScale({ prescribedCharacter: "rir", surface: "set" })).toBe(
            "rir"
        );
        expect(
            resolveRunEffortScale({ prescribedCharacter: "rpe", surface: "timed_block" })
        ).toBe("rpe");
    });
});

describe("buildRunLoggedEffort", () => {
    it("% RM sin pauta de esfuerzo: guarda RIR aunque defaultRpe viejo exista en el ejercicio", () => {
        const effort = buildRunLoggedEffort({
            prescribedCharacter: null,
            surface: "set",
            value: 2,
        });
        const payload = applyRunEffortToExecutionPayload(
            { training_session_id: 1, step_key: "s1", exercise_id: 1 },
            effort
        );
        expect(payload.effort_character).toBe("rir");
        expect(payload.effort_value).toBe(2);
        expect(payload.rpe).toBeUndefined();
    });

    it("sin pauta y sin valor: no envía esfuerzo", () => {
        const effort = buildRunLoggedEffort({
            prescribedCharacter: null,
            surface: "set",
            value: null,
        });
        const payload = applyRunEffortToExecutionPayload(
            { training_session_id: 1, step_key: "s1", exercise_id: 1 },
            effort
        );
        expect(payload.effort_character).toBeUndefined();
        expect(payload.effort_value).toBeUndefined();
    });

    it("bloque timed opcional: escala RPE", () => {
        const effort = buildRunLoggedEffort({
            prescribedCharacter: null,
            surface: "timed_block",
            value: 7,
        });
        expect(effort.scale).toBe("rpe");
        expect(effort.value).toBe(7);
    });
});