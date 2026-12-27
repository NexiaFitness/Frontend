/**
 * sessionDayGoals.ts — Qué pide el día y cuánto lleva puesto la sesión que se está montando.
 *
 * Contexto: constructor de sesión (Crear y Editar). Une los patrones del día
 * (GET /training-sessions/recommendations) con lo que cubre el borrador (validate-draft).
 * Notas de mantenimiento: función pura. Las series puestas son las directas, la misma regla que
 * weeklyVolumePanelModel. Un músculo con objetivo sale siempre, también con cero series: lo que
 * falta es justo lo que el entrenador tiene que ver.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import type { MissingDayPatternOut } from "../types/sessionLoad";
import type { SessionDayMovementPattern } from "../types/sessionRecommendations";
import type { VolumeWeekAlert, WeeklyVolumePanelRowModel } from "./weeklyVolumePanelModel";

export interface SessionDayPatternGoal {
    id: number;
    name: string;
    isCovered: boolean;
}

export interface SessionDayMuscleGoal {
    id: number;
    name: string;
    /** Series directas puestas en esta sesión. */
    doneSets: number;
    /** Null: hoy no tiene objetivo (sesión fuera del plan o día sin patrones). */
    targetSets: number | null;
    /** 0–100, relleno de la celda. 0 sin objetivo. */
    fillPct: number;
    isDone: boolean;
    /** Pasa de la banda del objetivo del día. */
    isOver: boolean;
    weekAlert: VolumeWeekAlert | null;
}

export interface SessionDayExtraMuscle {
    id: number;
    name: string;
    sets: number;
    /** direct: serie de trabajo de un músculo que hoy no toca. support: solo apoyo. */
    kind: "direct" | "support";
    weekAlert: VolumeWeekAlert | null;
}

export interface SessionDayGoals {
    patterns: SessionDayPatternGoal[];
    coveredPatterns: number;
    muscles: SessionDayMuscleGoal[];
    /** Lo que suma sin ser objetivo de hoy. */
    extras: SessionDayExtraMuscle[];
    /** False: los músculos van sin objetivo. */
    hasTargets: boolean;
}

export interface BuildSessionDayGoalsInput {
    rows: readonly WeeklyVolumePanelRowModel[];
    sessionWeekday: number | null;
    dayPatterns: readonly SessionDayMovementPattern[];
    /** Null mientras no hay respuesta del borrador: ningún patrón se da por cubierto. */
    missingDayPatterns: readonly MissingDayPatternOut[] | null;
}

function isDueToday(row: WeeklyVolumePanelRowModel, sessionWeekday: number | null): boolean {
    if (row.targetToday == null || row.targetToday <= 0) return false;
    return sessionWeekday == null || row.structureWeekdays.includes(sessionWeekday);
}

function toMuscleGoal(row: WeeklyVolumePanelRowModel, hasTarget: boolean): SessionDayMuscleGoal {
    const doneSets = row.directSets ?? 0;
    const targetSets = hasTarget ? row.targetToday : null;
    return {
        id: row.muscleGroupId,
        name: row.nameEs || `Grupo ${row.muscleGroupId}`,
        doneSets,
        targetSets,
        fillPct: targetSets ? Math.min(100, (doneSets / targetSets) * 100) : 0,
        isDone: targetSets != null && doneSets >= targetSets,
        isOver: targetSets != null && row.status === "excess",
        weekAlert: row.weekAlert,
    };
}

export function buildSessionDayGoals({
    rows,
    sessionWeekday,
    dayPatterns,
    missingDayPatterns,
}: BuildSessionDayGoalsInput): SessionDayGoals {
    const missingIds = new Set(missingDayPatterns?.map((item) => item.movement_pattern_id));
    const patterns = dayPatterns.map((pattern) => ({
        id: pattern.id,
        name: pattern.sub_pattern ? `${pattern.name_es} — ${pattern.sub_pattern}` : pattern.name_es,
        isCovered: missingDayPatterns != null && !missingIds.has(pattern.id),
    }));

    const due = rows.filter((row) => isDueToday(row, sessionWeekday));
    const hasTargets = due.length > 0;
    const shown = hasTargets ? due : rows.filter((row) => (row.directSets ?? 0) > 0);
    const shownIds = new Set(shown.map((row) => row.muscleGroupId));

    const extras: SessionDayExtraMuscle[] = [];
    for (const row of rows) {
        const direct = row.directSets ?? 0;
        const support = row.indirectSets ?? 0;
        const base = {
            id: row.muscleGroupId,
            name: row.nameEs || `Grupo ${row.muscleGroupId}`,
            weekAlert: row.weekAlert,
        };
        if (direct > 0) {
            if (!shownIds.has(row.muscleGroupId)) extras.push({ ...base, sets: direct, kind: "direct" });
        } else if (support > 0) {
            // En un músculo de hoy el aviso de semana ya sale en su celda.
            const weekAlert = shownIds.has(row.muscleGroupId) ? null : row.weekAlert;
            extras.push({ ...base, sets: support, kind: "support", weekAlert });
        }
    }

    return {
        patterns,
        coveredPatterns: patterns.filter((pattern) => pattern.isCovered).length,
        muscles: shown.map((row) => toMuscleGoal(row, hasTargets)),
        extras,
        hasTargets,
    };
}
