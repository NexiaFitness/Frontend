/**
 * weekPhrases.ts — Las dos frases sobre la semana: qué músculos se quedan cortos y cuáles se pasan
 * de lo habitual.
 *
 * Contexto: constructor y revisión de sesión (D-RS-6). El servidor decide a quién le pasa y
 * cuánto (`week_shortfall`, `above_usual_max`); aquí solo se escribe.
 * Notas de mantenimiento: son datos, no juicios. Una frase para todos los músculos, nunca un aviso
 * por casilla. Con la sesión vacía no se dice nada: todavía no falta, está por hacer.
 *
 * @author Frontend Team
 * @since 13.0.0
 */

import { formatSetVolume } from "./volumeDisplay";
import type { WeeklyVolumePanelRowModel } from "./weeklyVolumePanelModel";

export function joinEs(items: readonly string[]): string {
    if (items.length < 2) return items.join("");
    const last = items[items.length - 1];
    const and = /^h?i/i.test(last) ? "e" : "y";
    return `${items.slice(0, -1).join(", ")} ${and} ${last}`;
}

function nameOf(row: Pick<WeeklyVolumePanelRowModel, "muscleGroupId" | "nameEs">): string {
    return row.nameEs || `Grupo ${row.muscleGroupId}`;
}

/** «Con lo que hay puesto, Isquiotibiales se queda en 6 de 9 series esta semana.» */
export function formatWeekShortfall(
    rows: readonly Pick<
        WeeklyVolumePanelRowModel,
        "muscleGroupId" | "nameEs" | "draftSets" | "targetCenter" | "weekShortfall"
    >[],
): string | null {
    if (!rows.some((row) => row.draftSets > 0)) return null;
    const short = rows.flatMap((row) => {
        if (row.weekShortfall <= 0 || row.targetCenter == null) return [];
        return [{ name: nameOf(row), sets: formatSetVolume(row.targetCenter - row.weekShortfall), of: row.targetCenter }];
    });
    if (short.length === 0) return null;
    const [first, ...rest] = short;
    if (rest.length === 0) {
        return `Con lo que hay puesto, ${first.name} se queda en ${first.sets} de ${first.of} series esta semana.`;
    }
    const others = rest.map(({ name, sets, of }) => `${name} en ${sets} de ${of}`);
    return `Con lo que hay puesto, esta semana ${joinEs([
        `${first.name} se queda en ${first.sets} de ${first.of} series`,
        ...others,
    ])}.`;
}

/** «Con esta sesión, Pectorales llega a 24 series esta semana. Para su nivel, lo habitual es hasta 18.» */
export function formatWeekAboveUsual(
    rows: readonly Pick<WeeklyVolumePanelRowModel, "muscleGroupId" | "nameEs" | "weekTotal" | "aboveUsualMax">[],
): string | null {
    const above = rows.filter((row) => row.aboveUsualMax != null);
    if (above.length === 0) return null;
    const [first, ...rest] = above;
    const reached = joinEs([
        `${nameOf(first)} llega a ${formatSetVolume(first.weekTotal)} series`,
        ...rest.map((row) => `${nameOf(row)} a ${formatSetVolume(row.weekTotal)}`),
    ]);
    return `Con esta sesión, ${reached} esta semana. Para su nivel, lo habitual es hasta ${first.aboveUsualMax}.`;
}
