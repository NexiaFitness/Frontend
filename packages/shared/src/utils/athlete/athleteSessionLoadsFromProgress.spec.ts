/**
 * athleteSessionLoadsFromProgress.spec.ts — Cargas por sesión, no por fecha.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import { describe, expect, it } from "vitest";
import type { AthleteRunProgress } from "../../types/athleteRunProgress";
import type { SessionStructureView } from "../../sessionProgramming/sessionBlockView";
import {
    applySessionLoadComparison,
    buildSessionLoadsFromRunProgress,
    buildSessionLoadsFromStructureView,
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

    it("uses the reps of the heaviest set, not the highest reps of any set", () => {
        const rows = buildSessionLoadsFromRunProgress(
            progress(8821, [
                {
                    step_key: "a",
                    status: "registered",
                    kind: "execution",
                    exercise_id: 10,
                    weight_kg: 20,
                    reps: 10,
                },
                {
                    step_key: "b",
                    status: "registered",
                    kind: "execution",
                    exercise_id: 10,
                    weight_kg: 30,
                    reps: 5,
                },
            ]),
            new Map([[10, "Sentadilla"]])
        );

        expect(rows[0]?.maxWeight).toBe(30);
        expect(rows[0]?.maxReps).toBe(5);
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

describe("buildSessionLoadsFromStructureView", () => {
    it("reads actual_weight and actual_reps of that session", () => {
        const view: SessionStructureView = {
            totalExercises: 1,
            totalSets: 2,
            blocks: [
                {
                    blockId: 1,
                    blockTypeName: "Fuerza",
                    setType: "single_set",
                    objectiveText: null,
                    groups: [
                        {
                            groupId: "g1",
                            kind: "single_set",
                            badgeLabel: "SINGLE SET",
                            rounds: null,
                            timeCapMinutes: null,
                            intervalSeconds: null,
                            restBetweenSeconds: null,
                            slots: [
                                {
                                    slotLabel: "A",
                                    exerciseId: 10,
                                    exerciseName: "Sentadilla",
                                    notes: null,
                                    plannedAssistanceKg: null,
                                    plannedDistance: null,
                                    sets: [
                                        {
                                            label: "S1",
                                            index: 1,
                                            plannedReps: "10",
                                            plannedWeight: 20,
                                            plannedDuration: null,
                                            plannedRest: 60,
                                            effortCharacter: null,
                                            effortValue: null,
                                            actualReps: "10",
                                            actualWeight: 20,
                                            actualEffortValue: null,
                                            rowLoggedSets: 1,
                                            sourceLineId: 1,
                                        },
                                        {
                                            label: "S2",
                                            index: 2,
                                            plannedReps: "5",
                                            plannedWeight: 30,
                                            plannedDuration: null,
                                            plannedRest: 60,
                                            effortCharacter: null,
                                            effortValue: null,
                                            actualReps: "5",
                                            actualWeight: 30,
                                            actualEffortValue: null,
                                            rowLoggedSets: 1,
                                            sourceLineId: 2,
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        };

        const rows = buildSessionLoadsFromStructureView(view, new Map());
        expect(rows).toEqual([
            {
                exerciseId: 10,
                exerciseName: "Sentadilla",
                maxWeight: 30,
                maxReps: 5,
                previousWeight: null,
                weightDelta: null,
            },
        ]);
    });
});
