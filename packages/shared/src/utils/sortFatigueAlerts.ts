/**
 * sortFatigueAlerts.ts — Orden de las alertas de fatiga: lo más grave primero.
 * Contexto: el Inicio enseña pocas de entrada; una crítica no puede quedar detrás de «Ver todas».
 * Notas de mantenimiento: a igual gravedad, la más reciente. No muta la lista recibida.
 * @author Frontend Team
 * @since 10.2.0
 */

import type { FatigueAlert, FatigueAlertSeverity } from "../types/training";

const SEVERITY_RANK: Record<FatigueAlertSeverity, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
};

export function sortFatigueAlerts(alerts: readonly FatigueAlert[]): FatigueAlert[] {
    return [...alerts].sort(
        (left, right) =>
            SEVERITY_RANK[left.severity] - SEVERITY_RANK[right.severity] ||
            right.created_at.localeCompare(left.created_at),
    );
}
