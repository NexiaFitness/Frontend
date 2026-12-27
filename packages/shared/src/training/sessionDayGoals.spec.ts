/**
 * sessionDayGoals.spec.ts — Patrones cubiertos y músculos del día frente al borrador.
 */

import { describe, expect, it } from "vitest";
import { buildSessionDayGoals } from "./sessionDayGoals";
import type { WeeklyVolumePanelRowModel } from "./weeklyVolumePanelModel";

function row(patch: Partial<WeeklyVolumePanelRowModel>): WeeklyVolumePanelRowModel {
    return {
        muscleGroupId: 1,
        nameEs: "Cuádriceps",
        accumulated: 0,
        savedWeekWithoutSession: 0,
        directSets: 0,
        indirectSets: 0,
        draftSets: 0,
        targetToday: 3,
        rangeMin: 2,
        rangeMax: 4,
        targetCenter: 12,
        status: "deficit",
        patternSessionDays: 1,
        structureWeekdays: [2],
        weekAlert: null,
        dataScope: "session_draft",
        ...patch,
    };
}

const PATTERNS = [
    { id: 10, name_es: "Sentadilla", ui_bucket: "LOWER", sub_pattern: null },
    { id: 11, name_es: "Tracción", ui_bucket: "UPPER", sub_pattern: "horizontal" },
];

const base = { sessionWeekday: 2, dayPatterns: PATTERNS, missingDayPatterns: null };

describe("buildSessionDayGoals", () => {
    it("enseña los músculos de hoy también con cero series y marca los cumplidos", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [
                row({ directSets: 3, status: "on_target" }),
                row({ muscleGroupId: 2, nameEs: "Dorsales" }),
                row({ muscleGroupId: 3, nameEs: "Glúteo", directSets: 6, status: "excess" }),
                row({ muscleGroupId: 4, nameEs: "Tríceps", directSets: 1.5 }),
            ],
        });
        expect(goals.muscles.map(({ name, fillPct, isDone, isOver }) => [name, fillPct, isDone, isOver])).toEqual([
            ["Cuádriceps", 100, true, false],
            ["Dorsales", 0, false, false],
            ["Glúteo", 100, true, true],
            ["Tríceps", 50, false, false],
        ]);
    });

    it("lo que no toca hoy y el apoyo van aparte", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [
                row({ indirectSets: 1.5, weekAlert: { kind: "complete", remaining: null } }),
                row({ muscleGroupId: 2, nameEs: "Bíceps", structureWeekdays: [5], directSets: 2 }),
            ],
        });
        expect(goals.muscles.map((muscle) => muscle.name)).toEqual(["Cuádriceps"]);
        expect(goals.extras).toEqual([
            { id: 1, name: "Cuádriceps", sets: 1.5, kind: "support", weekAlert: null },
            { id: 2, name: "Bíceps", sets: 2, kind: "direct", weekAlert: null },
        ]);
    });

    it("sin objetivos enseña solo lo puesto, en neutro", () => {
        const goals = buildSessionDayGoals({
            rows: [
                row({ targetToday: 0, directSets: 4, status: "no_target" }),
                row({ muscleGroupId: 2, nameEs: "Dorsales", targetToday: 0, status: "no_target" }),
            ],
            sessionWeekday: null,
            dayPatterns: [],
            missingDayPatterns: [],
        });
        expect(goals.hasTargets).toBe(false);
        expect(goals.muscles).toHaveLength(1);
        expect(goals.muscles[0]).toMatchObject({ doneSets: 4, targetSets: null, isDone: false, fillPct: 0 });
    });

    it("cuenta los patrones cubiertos y no da ninguno por hecho sin respuesta", () => {
        const missing = [{ movement_pattern_id: 11, name_es: "Tracción", ui_bucket: "UPPER" }];
        const goals = buildSessionDayGoals({ ...base, rows: [], missingDayPatterns: missing });
        expect(goals.coveredPatterns).toBe(1);
        expect(goals.patterns.map((pattern) => pattern.isCovered)).toEqual([true, false]);
        expect(goals.patterns[1].name).toBe("Tracción — horizontal");
        expect(buildSessionDayGoals({ ...base, rows: [] }).coveredPatterns).toBe(0);
    });
});
