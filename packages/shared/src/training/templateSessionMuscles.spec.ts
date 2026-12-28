/**
 * templateSessionMuscles.spec.ts — La plantilla suma series sin objetivo de cliente.
 */

import { describe, expect, it } from "vitest";

import { countTemplateSessionMuscles } from "./templateSessionMuscles";

const squat = {
    exercise_id: 7,
    groups: [
        { muscle_group_id: 1, name: "Cuádriceps", multiplier: 1 },
        { muscle_group_id: 2, name: "Glúteo mayor", multiplier: 0.5 },
    ],
    empty_reason: null,
    is_plyometric: false,
};

describe("countTemplateSessionMuscles", () => {
    it("suma las series y deja fuera el calentamiento", () => {
        const rows = countTemplateSessionMuscles(
            [
                { exerciseId: 7, plannedSets: 3, warmup: false },
                { exerciseId: 7, plannedSets: 2, warmup: true },
            ],
            new Map([[7, squat]])
        );
        expect(rows).toEqual([
            { muscleGroupId: 1, name: "Cuádriceps", sets: 3 },
            { muscleGroupId: 2, name: "Glúteo mayor", sets: 1.5 },
        ]);
    });
});
