/**
 * Modelo puro: filas del panel de volumen.
 * En una sesión (session_draft) la cifra, la barra y el estado son las series que suma hoy
 * (el apoyo, la mitad) frente a lo que el servidor pide hoy. Las reglas de cuánto toca y de
 * cuándo la semana se queda corta son del servidor (day_muscle_targets, D-RS-1 a D-RS-6).
 */

import type { TodayCovered } from "../types/sessionLoad";
import { formatSetVolume } from "./volumeDisplay";

/** Pasarse o quedarse corto no es un estado: la cifra lo dice y decide el entrenador. */
export type WeeklyVolumeRowStatus = "pending" | "reached" | "no_target";

/** Constructor create vs edit — controla fuente de datos del panel. */
export type WeeklyClientVolumePanelIntent = "create_session" | "edit_session";

/**
 * session_draft: numerador y desglose solo de esta sesión (draft_sets).
 * weekly_saved: acumulado semanal guardado (GET weekly-by-muscle).
 */
export type WeeklyVolumePanelDataScope = "session_draft" | "weekly_saved";

export interface WeeklyVolumePanelApiRowInput {
    muscle_group_id: number;
    name_es: string;
    planned_sets_sum: number;
    direct_sets?: number;
    indirect_sets?: number;
    draft_sets?: number;
    daily_target?: number | null;
    week_shortfall?: number;
    today_covered?: TodayCovered | null;
    projected_total?: number;
    above_usual_max?: number | null;
    data_scope: WeeklyVolumePanelDataScope;
}

/** Lo que se lee en un músculo de hoy que ya no pide nada. */
export const TODAY_COVERED_LABEL: Record<TodayCovered, string> = {
    week_complete: "Semana completa",
    other_session_today: "Ya está en la otra sesión de hoy",
};

export function resolveVolumeStatus(sets: number, target: number | null): WeeklyVolumeRowStatus {
    if (target == null || target <= 0) return "no_target";
    return sets >= target ? "reached" : "pending";
}

export function volumeBarWidthPct(row: WeeklyVolumePanelRowModel): number {
    if (row.todayCovered) return 100;
    if (row.status === "no_target") {
        const cap = Math.max(row.draftSets, 10);
        return Math.min(100, (row.draftSets / cap) * 100);
    }
    if (row.targetToday != null && row.targetToday > 0) {
        return Math.min(100, (row.draftSets / row.targetToday) * 100);
    }
    if (row.targetCenter != null && row.targetCenter > 0) {
        return Math.min(100, (row.accumulated / row.targetCenter) * 100);
    }
    return 0;
}

/** Hoy: «3,5/5»; «Semana completa» si ya está; «3,5 series» si hoy no se pide. Consulta semanal: el acumulado. */
export function formatVolumeRatio(
    row: Pick<
        WeeklyVolumePanelRowModel,
        "draftSets" | "targetToday" | "todayCovered" | "accumulated" | "targetCenter" | "dataScope"
    >,
): string {
    if (row.todayCovered) {
        const label = TODAY_COVERED_LABEL[row.todayCovered];
        return row.draftSets > 0 ? `${formatSetVolume(row.draftSets)} series · ${label}` : label;
    }
    if (row.targetToday != null && row.targetToday > 0) {
        return `${formatSetVolume(row.draftSets)}/${row.targetToday}`;
    }
    if (row.dataScope === "session_draft") return `${formatSetVolume(row.draftSets)} series`;
    const week = formatSetVolume(row.accumulated);
    return row.targetCenter != null ? `${week}/${row.targetCenter} esta semana` : `${week} esta semana`;
}

/** Mapea fila validate-draft a input del panel (lo de hoy). */
export function mapSessionLoadDraftRowToPanelInput(row: {
    muscle_group_id: number;
    name_es: string;
    draft_sets: number;
    draft_direct?: number;
    draft_indirect?: number;
    daily_target: number;
    week_shortfall?: number;
    today_covered?: TodayCovered | null;
    projected_total?: number;
    above_usual_max?: number | null;
}): WeeklyVolumePanelApiRowInput {
    const draftSets = row.draft_sets ?? 0;
    return {
        muscle_group_id: row.muscle_group_id,
        name_es: row.name_es,
        planned_sets_sum: draftSets,
        direct_sets: row.draft_direct ?? 0,
        indirect_sets: row.draft_indirect ?? 0,
        draft_sets: draftSets,
        daily_target: row.daily_target,
        week_shortfall: row.week_shortfall,
        today_covered: row.today_covered,
        projected_total: row.projected_total,
        above_usual_max: row.above_usual_max,
        data_scope: "session_draft",
    };
}

/** Mapea fila GET weekly-by-muscle (sesiones ya guardadas en la semana). */
export function mapWeeklySavedRowToPanelInput(row: {
    muscle_group_id: number;
    name_es: string;
    planned_sets_sum: number;
    direct_sets?: number;
    indirect_sets?: number;
}): WeeklyVolumePanelApiRowInput {
    return {
        muscle_group_id: row.muscle_group_id,
        name_es: row.name_es,
        planned_sets_sum: row.planned_sets_sum,
        direct_sets: row.direct_sets,
        indirect_sets: row.indirect_sets,
        draft_sets: 0,
        data_scope: "weekly_saved",
    };
}

/** Mapea fila de validación de sesión (V1) al modelo del panel de volumen. */
export function volumeMuscleValidationToPanelRow(mg: {
    muscle_group_id: number;
    name_es: string;
    weekly_target: number;
    daily_expected: number;
    actual_sets: number;
    direct_sets?: number;
    indirect_sets?: number;
}): WeeklyVolumePanelRowModel {
    const targetToday = mg.daily_expected > 0 ? mg.daily_expected : null;
    const draftSets = mg.actual_sets;

    return {
        muscleGroupId: mg.muscle_group_id,
        nameEs: mg.name_es?.trim() || "",
        accumulated: draftSets,
        directSets: mg.direct_sets ?? 0,
        indirectSets: mg.indirect_sets ?? 0,
        draftSets,
        targetToday,
        todayCovered: null,
        targetCenter: mg.weekly_target > 0 ? mg.weekly_target : null,
        status: resolveVolumeStatus(draftSets, targetToday),
        weekShortfall: 0,
        weekTotal: draftSets,
        aboveUsualMax: null,
        dataScope: "session_draft",
    };
}

export interface WeeklyVolumePanelRowModel {
    muscleGroupId: number;
    nameEs: string;
    accumulated: number;
    /** Decisión D1: sets directos (prime_mover) */
    directSets?: number;
    /** Decisión D1: sets indirectos (synergist) */
    indirectSets?: number;
    draftSets: number;
    targetToday: number | null;
    /** Hoy toca, pero ya está hecho. Con valor, `targetToday` es null. */
    todayCovered: TodayCovered | null;
    targetCenter: number | null;
    status: WeeklyVolumeRowStatus;
    /** Series que a la semana le faltarán sin remedio: hoy es el último día. 0 = nada que avisar. */
    weekShortfall: number;
    /** Series de la semana contando esta sesión. */
    weekTotal: number;
    /** Tope semanal habitual del cliente, solo si esta sesión hace que se pase. */
    aboveUsualMax: number | null;
    dataScope: WeeklyVolumePanelDataScope;
}

/** `targetCenter`: objetivo semanal. Solo juzga la consulta semanal; una sesión se mide con lo de hoy. */
export function buildWeeklyVolumePanelRows(
    apiRows: WeeklyVolumePanelApiRowInput[],
    targetCenter: number | null,
): WeeklyVolumePanelRowModel[] {
    return apiRows.map((r) => {
        const isSession = r.data_scope === "session_draft";
        const draftSets = r.draft_sets ?? 0;
        const targetToday = r.daily_target != null && r.daily_target > 0 ? r.daily_target : null;
        const todayCovered = r.today_covered ?? null;
        const isAskedToday = targetToday != null || todayCovered != null;
        const weekTarget = isSession && !isAskedToday ? null : targetCenter;
        const accumulated = isSession ? draftSets : r.planned_sets_sum;
        return {
            muscleGroupId: r.muscle_group_id,
            nameEs: r.name_es ?? "",
            accumulated,
            directSets: r.direct_sets,
            indirectSets: r.indirect_sets,
            draftSets,
            targetToday,
            todayCovered,
            targetCenter: weekTarget,
            status: todayCovered ? "reached" : resolveVolumeStatus(accumulated, isSession ? targetToday : weekTarget),
            weekShortfall: r.week_shortfall ?? 0,
            weekTotal: r.projected_total ?? accumulated,
            aboveUsualMax: r.above_usual_max ?? null,
            dataScope: r.data_scope,
        };
    });
}

/** Delta vs semana anterior (solo volumen planificado acumulado). */
export function formatPriorWeekDelta(
    currentTotal: number,
    priorTotal: number | null | undefined
): string | null {
    if (priorTotal == null) {
        return null;
    }
    const delta = currentTotal - priorTotal;
    if (delta === 0) {
        return "= sem. ant.";
    }
    const sign = delta > 0 ? "+" : "";
    return `${sign}${formatSetVolume(delta)} vs sem. ant.`;
}

export function priorWeekTotalByMuscle(
    priorRows: Array<{ muscle_group_id: number; planned_sets_sum: number }> | undefined,
    muscleGroupId: number
): number | null {
    if (!priorRows?.length) {
        return null;
    }
    const row = priorRows.find((r) => r.muscle_group_id === muscleGroupId);
    return row ? row.planned_sets_sum : 0;
}
