/**
 * weekShortfall.ts — La única frase sobre la semana: qué músculos se quedan cortos sin remedio.
 *
 * Contexto: constructor y revisión de sesión (D-RS-6). El servidor decide a quién le pasa y
 * cuánto falta (`week_shortfall`); aquí solo se escribe.
 * Notas de mantenimiento: una frase para todos los músculos, nunca un aviso por casilla. Con la
 * sesión vacía no se dice nada: todavía no falta, está por hacer.
 *
 * @author Frontend Team
 * @since 13.0.0
 */

import { formatSetVolume } from "./volumeDisplay";
import type { WeeklyVolumePanelRowModel } from "./weeklyVolumePanelModel";

function joinEs(items: readonly string[]): string {
    if (items.length < 2) return items.join("");
    const last = items[items.length - 1];
    const and = /^h?i/i.test(last) ? "e" : "y";
    return `${items.slice(0, -1).join(", ")} ${and} ${last}`;
}

/** «Isquiotibiales no vuelve a entrenarse esta semana y se queda en 6 de 9 series.» */
export function formatWeekShortfall(
    rows: readonly Pick<
        WeeklyVolumePanelRowModel,
        "muscleGroupId" | "nameEs" | "draftSets" | "targetCenter" | "weekShortfall"
    >[],
): string | null {
    if (!rows.some((row) => row.draftSets > 0)) return null;
    const short = rows.flatMap((row) => {
        if (row.weekShortfall <= 0 || row.targetCenter == null) return [];
        const sets = `${formatSetVolume(row.targetCenter - row.weekShortfall)} de ${row.targetCenter}`;
        return [{ name: row.nameEs || `Grupo ${row.muscleGroupId}`, sets }];
    });
    if (short.length === 0) return null;
    if (short.length === 1) {
        return `${short[0].name} no vuelve a entrenarse esta semana y se queda en ${short[0].sets} series.`;
    }
    return `Esta semana no vuelven a entrenarse y se quedan cortos: ${joinEs(
        short.map(({ name, sets }) => `${name} (${sets} series)`),
    )}.`;
}
