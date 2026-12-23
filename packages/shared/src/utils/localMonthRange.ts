/**
 * localMonthRange.ts — Primer y último día del mes, en fecha local.
 * Contexto: la agenda y las sesiones del cliente piden al servidor el mes que se está viendo.
 * Notas de mantenimiento: nunca con toISOString: en España la medianoche es el día anterior en
 * hora universal, y el mes perdía su último día.
 * @author Frontend Team
 * @since 9.2.0
 */

import { toLocalISO } from "./periodBlockOverlap";

export interface LocalMonthRange {
    start_date: string;
    end_date: string;
}

export function localMonthRange(day: Date): LocalMonthRange {
    const year = day.getFullYear();
    const month = day.getMonth();
    return {
        start_date: toLocalISO(new Date(year, month, 1)),
        end_date: toLocalISO(new Date(year, month + 1, 0)),
    };
}
