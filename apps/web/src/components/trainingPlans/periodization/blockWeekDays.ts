/**
 * blockWeekDays.ts — Días visibles de cada semana en «Ver semanas».
 *
 * Contexto: el constructor enseña los días habituales del cliente. En «Ver semanas»
 * el entrenador puede añadir un día que cae dentro del bloque o quitar uno de esa semana.
 * Notas de mantenimiento: funciones puras. Un día quitado no vuelve a salir aunque
 * siga en los días habituales, hasta que se añada otra vez.
 */

import {
    getTrainingDatesInRange,
    TRAINING_DAY_VALUES,
    type TrainingDateInfo,
} from "@nexia/shared";
import type { WeeklyStructureWeekCreate } from "@nexia/shared/types/weeklyStructure";

export type WeekDayMap = Record<number, number[]>;

const ALL_TRAINING_DAYS = [...TRAINING_DAY_VALUES];

export function blockDatesByWeek(
    startDate: string,
    endDate: string,
): Map<number, TrainingDateInfo[]> {
    const map = new Map<number, TrainingDateInfo[]>();
    for (const day of getTrainingDatesInRange(startDate, endDate, ALL_TRAINING_DAYS)) {
        const bucket = map.get(day.weekOrdinal) ?? [];
        bucket.push(day);
        map.set(day.weekOrdinal, bucket);
    }
    return map;
}

export function initialWeekDays(
    startDate: string,
    endDate: string,
    trainingDays: readonly string[] | null | undefined,
    draft: readonly WeeklyStructureWeekCreate[],
): WeekDayMap {
    const habitual = new Set(
        getTrainingDatesInRange(startDate, endDate, trainingDays).map(
            (day) => `${day.weekOrdinal}-${day.dayOfWeek}`,
        ),
    );
    const dates = blockDatesByWeek(startDate, endDate);
    const result: WeekDayMap = {};
    for (const [ordinal, days] of dates) {
        const fromDraft = draft.find((week) => week.week_ordinal === ordinal);
        const chosen = new Set<number>();
        for (const day of days) {
            if (habitual.has(`${ordinal}-${day.dayOfWeek}`)) chosen.add(day.dayOfWeek);
        }
        for (const day of fromDraft?.days ?? []) {
            if (days.some((item) => item.dayOfWeek === day.day_of_week)) {
                chosen.add(day.day_of_week);
            }
        }
        result[ordinal] = [...chosen].sort((a, b) => a - b);
    }
    return result;
}

export function daysAvailableToAdd(
    startDate: string,
    endDate: string,
    weekOrdinal: number,
    current: readonly number[],
): TrainingDateInfo[] {
    const taken = new Set(current);
    return (blockDatesByWeek(startDate, endDate).get(weekOrdinal) ?? []).filter(
        (day) => !taken.has(day.dayOfWeek),
    );
}

export function missingWeekOrdinals(
    startDate: string,
    endDate: string,
    draft: readonly WeeklyStructureWeekCreate[],
): number[] {
    const present = new Set(draft.map((week) => week.week_ordinal));
    return [...blockDatesByWeek(startDate, endDate).keys()]
        .filter((ordinal) => !present.has(ordinal))
        .sort((a, b) => a - b);
}

export function dropDayFromWeek(
    draft: readonly WeeklyStructureWeekCreate[],
    weekOrdinal: number,
    dayOfWeek: number,
): WeeklyStructureWeekCreate[] {
    return draft.map((week) =>
        week.week_ordinal === weekOrdinal
            ? {
                  ...week,
                  days: week.days.filter((day) => day.day_of_week !== dayOfWeek),
              }
            : week,
    );
}

export function mergeDraftDaysIntoWeekDays(
    weekDays: WeekDayMap,
    draft: readonly WeeklyStructureWeekCreate[],
    startDate: string,
    endDate: string,
): WeekDayMap {
    const dates = blockDatesByWeek(startDate, endDate);
    const next: WeekDayMap = { ...weekDays };
    for (const week of draft) {
        const allowed = new Set(
            (dates.get(week.week_ordinal) ?? []).map((day) => day.dayOfWeek),
        );
        const chosen = new Set(next[week.week_ordinal] ?? []);
        for (const day of week.days) {
            if (allowed.has(day.day_of_week)) chosen.add(day.day_of_week);
        }
        next[week.week_ordinal] = [...chosen].sort((a, b) => a - b);
    }
    return next;
}

export function keepVisibleWeeks(
    draft: readonly WeeklyStructureWeekCreate[],
    weekDays: WeekDayMap,
): WeeklyStructureWeekCreate[] {
    const present = new Set(draft.map((week) => week.week_ordinal));
    const next = [...draft];
    for (const [rawOrdinal, days] of Object.entries(weekDays)) {
        const ordinal = Number(rawOrdinal);
        if (present.has(ordinal) || days.length === 0) continue;
        next.push({ week_ordinal: ordinal, label: null, days: [] });
    }
    return next.sort((a, b) => a.week_ordinal - b.week_ordinal);
}

export function addWeekFromTemplate(
    draft: readonly WeeklyStructureWeekCreate[],
    weekOrdinal: number,
): WeeklyStructureWeekCreate[] {
    const template = draft.find((week) => week.week_ordinal === 1);
    if (!template || draft.some((week) => week.week_ordinal === weekOrdinal)) {
        return draft.map((week) => ({
            ...week,
            days: week.days.map((day) => ({
                ...day,
                patterns: day.patterns.map((pattern) => ({ ...pattern })),
            })),
        }));
    }
    return [
        ...draft,
        {
            week_ordinal: weekOrdinal,
            label: template.label ?? null,
            days: template.days.map((day) => ({
                day_of_week: day.day_of_week,
                patterns: day.patterns.map((pattern) => ({
                    movement_pattern_id: pattern.movement_pattern_id,
                    sub_pattern: pattern.sub_pattern ?? null,
                })),
            })),
        },
    ].sort((a, b) => a.week_ordinal - b.week_ordinal);
}
