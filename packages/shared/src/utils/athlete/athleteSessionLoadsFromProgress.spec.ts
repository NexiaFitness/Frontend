/**
 * athleteSessionLoadsFromProgress.spec.ts — Cargas por sesión, no por fecha.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import { describe, expect, it } from "vitest";
import type { AthleteRunProgress } from "../../types/athleteRunProgress";
import {
    applySessionLoadComparison,
    buildSessionLoadsFromRunProgress,
} from "./athleteSessionLoadsFromProgress";

function progress(
    sessionId: number,
    steps: AthleteRunProgress["steps"]
): AthleteRunProgress {
    return {
        training_session_id: sessionId,
        steps,
        blocks: [],
        pending_count: 0,
    };
}

describe("buildSessionLoadsFromRunProgress", () => {
    it("keeps only registered loads of that session", () => {
        const names = new Map<number, string>([
            [10, "Sentadilla en Tijera"],
            [20, "Sentadilla Búlgara con Barra"],
        ]);
        const rows = buildSessionLoadsFromRunProgress(
            progress(8821, [
                {
                    step_key: "a",
                    status: "registered",
                    kind: "execution",
                    exercise_id: 10,
                    weight_kg: 12,
                    reps: 8,
                },
                {
                    step_key: "b",
                    status: "not_performed",
                    kind: "execution",
                    exercise_id: 20,
                    weight_kg: 20,
                    reps: 10,
                },
            ]),
            names
        );

        expect(rows).toEqual([
            {
                exerciseId: 10,
                exerciseName: "Sentadilla en Tijera",
                maxWeight: 12,
                maxReps: 8,
                previousWeight: null,
                weightDelta: null,
            },
        ]);
    });

    it("returns an empty list when the session has no registered loads", () => {
        expect(
            buildSessionLoadsFromRunProgress(
                progress(8821, [
                    {
                        step_key: "a",
                        status: "not_performed",
                        kind: "execution",
                        exercise_id: 10,
                    },
                ]),
                new Map()
            )
        ).toEqual([]);
    });
});

describe("applySessionLoadComparison", () => {
    it("compares the same exercise against the previous session", () => {
        const current = buildSessionLoadsFromRunProgress(
            progress(2, [
                {
                    step_key: "a",
                    status: "registered",
                    kind: "execution",
                    exercise_id: 20,
                    weight_kg: 22.5,
                    reps: 8,
                },
            ]),
            new Map([[20, "Sentadilla Búlgara con Barra"]])
        );
        const previous = buildSessionLoadsFromRunProgress(
            progress(1, [
                {
                    step_key: "a",
                    status: "registered",
                    kind: "execution",
                    exercise_id: 20,
                    weight_kg: 20,
                    reps: 10,
                },
            ]),
            new Map([[20, "Sentadilla Búlgara con Barra"]])
        );

        expect(applySessionLoadComparison(current, previous)[0]?.weightDelta).toBe(2.5);
    });
});
