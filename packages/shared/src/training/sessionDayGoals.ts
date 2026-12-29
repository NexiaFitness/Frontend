/**
 * sessionDayGoals.ts — Qué pide el día y cuánto lleva puesto la sesión que se está montando.
 *
 * Contexto: constructor de sesión (Crear y Editar). Une los patrones del día
 * (GET /training-sessions/recommendations) con lo que cubre el borrador (validate-draft).
 * Notas de mantenimiento: función pura. Las series puestas son las que suman (el apoyo, la mitad),
 * las mismas que cuenta la semana (D-RS-5). Un músculo con objetivo sale siempre, también con cero series: lo que
 * falta es justo lo que el entrenador tiene que ver.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { movementPatternName } from "../exercises/movementPatternDisplay";
import type { MissingDayPatternOut, TodayCovered } from "../types/sessionLoad";
import type { SessionDayMovementPattern } from "../types/sessionRecommendations";
import { formatWeekAboveUsual, formatWeekShortfall } from "./weekPhrases";
import type { WeeklyVolumePanelRowModel } from "./weeklyVolumePanelModel";

export interface SessionDayPatternGoal {
    id: number;
    name: string;
    isCovered: boolean;
}

export interface SessionDayMuscleGoal {
    id: number;
    name: string;
    /** Series que suma esta sesión; el apoyo, la mitad. */
    doneSets: number;
    /** Null: hoy no tiene objetivo (sesión fuera del plan o día sin patrones). */
    targetSets: number | null;
    /** 0–100, relleno de la celda. 0 sin objetivo. */
    fillPct: number;
    isDone: boolean;
    /** Hoy toca, pero la semana o la otra sesión del día ya lo cubren. */
    covered: TodayCovered | null;
}

export interface SessionDayExtraMuscle {
    id: number;
    name: string;
    sets: number;
    /** direct: serie de trabajo de un músculo que hoy no toca. support: solo apoyo. */
    kind: "direct" | "support";
}

export interface SessionDayGoals {
    patterns: SessionDayPatternGoal[];
    coveredPatterns: number;
    /** False mientras el borrador no ha respondido: todavía no se sabe qué patrón está puesto. */
    patternsCoverageKnown: boolean;
    muscles: SessionDayMuscleGoal[];
    /** Lo que suma sin ser objetivo de hoy. */
    extras: SessionDayExtraMuscle[];
    /** False: los músculos van sin objetivo. */
    hasTargets: boolean;
    /** Frase única con los músculos que esta semana ya no llegan. Null si no falta nada. */
    weekShortfall: string | null;
    /** Frase única con los que esta semana pasan de lo habitual para el cliente. Null si ninguno. */
    weekAboveUsual: string | null;
}

export interface BuildSessionDayGoalsInput {
    rows: readonly WeeklyVolumePanelRowModel[];
    dayPatterns: readonly SessionDayMovementPattern[];
    /** Null mientras no hay respuesta del borrador: ningún patrón se da por cubierto. */
    missingDayPatterns: readonly MissingDayPatternOut[] | null;
}

function isDueToday(row: WeeklyVolumePanelRowModel): boolean {
    return (
        row.listedToday ||
        row.todayCovered != null ||
        (row.targetToday != null && row.targetToday > 0)
    );
}

/** Los músculos con número van primero. Zona media, sin objetivo semanal, al final. */
function hasWeeklyNumber(row: WeeklyVolumePanelRowModel): boolean {
    return row.todayCovered != null || (row.targetToday != null && row.targetToday > 0);
}

export function orderDayMuscles<T extends WeeklyVolumePanelRowModel>(rows: readonly T[]): T[] {
    return [...rows].sort((left, right) => Number(hasWeeklyNumber(right)) - Number(hasWeeklyNumber(left)));
}

function toMuscleGoal(row: WeeklyVolumePanelRowModel, hasTarget: boolean): SessionDayMuscleGoal {
    const doneSets = row.draftSets;
    const targetSets = hasTarget ? row.targetToday : null;
    return {
        id: row.muscleGroupId,
        name: row.nameEs || `Grupo ${row.muscleGroupId}`,
        doneSets,
        targetSets,
        fillPct: targetSets ? Math.min(100, (doneSets / targetSets) * 100) : 0,
        isDone: row.todayCovered != null || (targetSets != null && doneSets >= targetSets),
        covered: row.todayCovered,
    };
}

export function buildSessionDayGoals({
    rows,
    dayPatterns,
    missingDayPatterns,
}: BuildSessionDayGoalsInput): SessionDayGoals {
    const missingIds = new Set(missingDayPatterns?.map((item) => item.movement_pattern_id));
    const patterns = dayPatterns.map((pattern) => ({
        id: pattern.id,
        name: movementPatternName(pattern),
        isCovered: missingDayPatterns != null && !missingIds.has(pattern.id),
    }));

    const due = rows.filter(isDueToday);
    const hasTargets = due.some(
        (row) => row.todayCovered != null || (row.targetToday != null && row.targetToday > 0),
    );
    const shown = due.length > 0 ? due : rows.filter((row) => (row.directSets ?? 0) > 0);
    const shownIds = new Set(shown.map((row) => row.muscleGroupId));

    const extras: SessionDayExtraMuscle[] = [];
    for (const row of rows) {
        if (shownIds.has(row.muscleGroupId)) continue;
        const direct = row.directSets ?? 0;
        const support = row.indirectSets ?? 0;
        const base = {
            id: row.muscleGroupId,
            name: row.nameEs || `Grupo ${row.muscleGroupId}`,
        };
        if (direct > 0) extras.push({ ...base, sets: row.draftSets, kind: "direct" });
        else if (support > 0) extras.push({ ...base, sets: support, kind: "support" });
    }

    return {
        patterns,
        coveredPatterns: patterns.filter((pattern) => pattern.isCovered).length,
        patternsCoverageKnown: missingDayPatterns != null,
        muscles: orderDayMuscles(shown).map((row) => toMuscleGoal(row, hasTargets)),
        extras,
        hasTargets,
        weekShortfall: formatWeekShortfall(rows),
        weekAboveUsual: formatWeekAboveUsual(rows),
    };
}
