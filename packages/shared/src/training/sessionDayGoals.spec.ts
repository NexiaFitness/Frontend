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
        directSets: 0,
        indirectSets: 0,
        draftSets: 0,
        targetToday: 3,
        todayCovered: null,
        listedToday: false,
        targetCenter: 12,
        status: "pending",
        weekShortfall: 0,
        weekTotal: 0,
        aboveUsualMax: null,
        dataScope: "session_draft",
        ...patch,
    };
}

const PATTERNS = [
    { id: 10, name_es: "Sentadilla", ui_bucket: "LOWER", sub_pattern: null },
    { id: 11, name_es: "Tracción", ui_bucket: "UPPER", sub_pattern: "horizontal" },
];

const base = { dayPatterns: PATTERNS, missingDayPatterns: null };

describe("buildSessionDayGoals", () => {
    it("enseña los músculos de hoy también con cero series y marca los cumplidos", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [
                row({ draftSets: 3, status: "reached" }),
                row({ muscleGroupId: 2, nameEs: "Dorsales" }),
                row({ muscleGroupId: 3, nameEs: "Glúteo", draftSets: 6, status: "reached" }),
                row({ muscleGroupId: 4, nameEs: "Tríceps", directSets: 1, indirectSets: 0.5, draftSets: 1.5 }),
            ],
        });
        expect(goals.muscles.map(({ name, fillPct, isDone }) => [name, fillPct, isDone])).toEqual([
            ["Cuádriceps", 100, true],
            ["Dorsales", 0, false],
            ["Glúteo", 100, true],
            ["Tríceps", 50, false],
        ]);
    });

    it("el apoyo de un músculo de hoy suma en su casilla; lo demás va aparte", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [
                row({ indirectSets: 1.5, draftSets: 1.5 }),
                row({ muscleGroupId: 2, nameEs: "Bíceps", targetToday: null, directSets: 2, indirectSets: 1, draftSets: 3 }),
                row({ muscleGroupId: 3, nameEs: "Antebrazos", targetToday: null, indirectSets: 2, draftSets: 2 }),
            ],
        });
        expect(goals.muscles.map(({ name, doneSets }) => [name, doneSets])).toEqual([["Cuádriceps", 1.5]]);
        expect(goals.extras).toEqual([
            { id: 2, name: "Bíceps", sets: 3, kind: "direct" },
            { id: 3, name: "Antebrazos", sets: 2, kind: "support" },
        ]);
    });

    it("un músculo ya cubierto sigue en la tarjeta, hecho y sin objetivo", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [row({ targetToday: null, todayCovered: "week_complete" })],
        });
        expect(goals.hasTargets).toBe(true);
        expect(goals.muscles).toHaveLength(1);
        expect(goals.muscles[0]).toMatchObject({ isDone: true, targetSets: null, covered: "week_complete" });
    });

    it("sin objetivos enseña solo lo puesto, en neutro", () => {
        const goals = buildSessionDayGoals({
            rows: [
                row({ targetToday: 0, directSets: 4, draftSets: 4, status: "no_target" }),
                row({ muscleGroupId: 2, nameEs: "Dorsales", targetToday: 0, status: "no_target" }),
            ],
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
        expect(goals.patternsCoverageKnown).toBe(true);
        const pending = buildSessionDayGoals({ ...base, rows: [] });
        expect(pending.coveredPatterns).toBe(0);
        expect(pending.patternsCoverageKnown).toBe(false);
    });

    it("un músculo de hoy sin número sale en su casilla, no en también trabaja", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [
                row({
                    nameEs: "Zona media / Core",
                    targetToday: null,
                    listedToday: true,
                    status: "no_target",
                }),
            ],
        });
        expect(goals.muscles.map((muscle) => muscle.name)).toEqual(["Zona media / Core"]);
        expect(goals.muscles[0].targetSets).toBeNull();
        expect(goals.extras).toEqual([]);
        expect(goals.hasTargets).toBe(false);
    });

    it("deja Zona media después de los músculos con objetivo", () => {
        const goals = buildSessionDayGoals({
            ...base,
            rows: [
                row({
                    muscleGroupId: 1,
                    nameEs: "Zona media / Core",
                    targetToday: null,
                    listedToday: true,
                    status: "no_target",
                }),
                row({ muscleGroupId: 8, nameEs: "Pectorales", targetToday: 3 }),
            ],
        });
        expect(goals.muscles.map((muscle) => muscle.name)).toEqual([
            "Pectorales",
            "Zona media / Core",
        ]);
    });
});
