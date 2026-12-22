/**
 * orgCompareDisplay.ts — Textos de celdas compare (sin API ni React).
 * Contexto: OrgCompareTable vía orgCompareCopy en web.
 * @author Frontend Team
 * @since 8.0.0
 */

import type { OrgCompareRow } from "../types/orgCompare";
import { sessionsPerClientRatio } from "./orgStatisticsMath";

const NO_DATA = "Sin datos";
const NO_SESSIONS = "Ninguna sesión";

export function formatSessionsPerClientValue(
    row: OrgCompareRow,
    locale: string = "es-ES",
): { value: string; detail: string | null } {
    const ratio = sessionsPerClientRatio(row);
    if (ratio == null) {
        return { value: NO_DATA, detail: null };
    }
    const completed = row.sessions_per_client_completed;
    if (completed === 0) {
        return { value: NO_SESSIONS, detail: null };
    }
    return {
        value: ratio.toLocaleString(locale, { maximumFractionDigits: 1 }),
        detail: completed != null ? `${completed} ${completed === 1 ? "sesión" : "sesiones"}` : null,
    };
}