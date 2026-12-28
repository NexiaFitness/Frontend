/**
 * useBlockDayShareNotice.ts — Aviso del resumen: un músculo en un solo día.
 *
 * Contexto: el bloque aún no está guardado. El plan va en la URL (`plan`); el
 * servidor mira el borrador con la misma regla que el constructor. No bloquea guardar.
 *
 * @author Frontend Team
 * @since v14.0.0
 */

import { useSearchParams } from "react-router-dom";
import { useGetBlockDayShareWarningsQuery } from "@nexia/shared/api/periodBlocksApi";
import { formatSingleDayShareNotice } from "@nexia/shared/training/singleDayShareNotice";
import type { WeeklyStructureWeekCreate } from "@nexia/shared/types/weeklyStructure";

export function useBlockDayShareNotice(
    volumeLevel: number,
    weeklyStructure: readonly WeeklyStructureWeekCreate[],
): string | null {
    const [searchParams] = useSearchParams();
    const planId = Number(searchParams.get("plan"));
    const skip =
        !Number.isInteger(planId) || planId <= 0 || weeklyStructure.length === 0;
    const { data } = useGetBlockDayShareWarningsQuery(
        { planId, volumeLevel, weeks: [...weeklyStructure] },
        { skip },
    );
    return formatSingleDayShareNotice(data?.weeks ?? [], weeklyStructure.length);
}
