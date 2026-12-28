/**
 * persistDeletedWeeks.ts — Borra en el servidor las semanas que ya no están en el borrador.
 *
 * Contexto: «Eliminar semana» solo cambia el borrador. El guardado es el que llama al DELETE.
 * La semana 1 no se borra: sin ella no hay semana tipo.
 */

import type { WeeklyStructureOut } from "@nexia/shared/types/weeklyStructure";
import type { WeeklyStructureWeekCreate } from "@nexia/shared/types/weeklyStructure";

type DeleteWeek = (args: {
    planId: number;
    blockId: number;
    weekId: number;
}) => { unwrap: () => Promise<unknown> };

export async function persistDeletedWeeks(
    planId: number,
    blockId: number,
    draft: readonly WeeklyStructureWeekCreate[],
    existing: WeeklyStructureOut | undefined,
    deleteWeek: DeleteWeek,
): Promise<boolean> {
    const kept = new Set(draft.map((week) => week.week_ordinal));
    let deleted = false;
    for (const week of existing?.weeks ?? []) {
        if (week.week_ordinal === 1 || kept.has(week.week_ordinal) || week.id == null) {
            continue;
        }
        await deleteWeek({ planId, blockId, weekId: week.id }).unwrap();
        deleted = true;
    }
    return deleted;
}
