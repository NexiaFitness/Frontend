/**
 * orgCentersPresentation.ts — Pantalla comparativa de centros (bloque 4).
 */

import type { SupervisionCenterManager, SupervisionCenterMetrics, SupervisionCenterRow } from "@nexia/shared";
import type { OrgClientView } from "./orgSupervisionList";
import { orgCompanyClientsPath } from "./orgPortalPaths";
import {
    countMeta,
    supervisionAttentionTone,
    type SupervisionMetricFigure,
} from "./orgSupervisionCopy";

export const ORG_CENTERS_TITLE = "Centros";

export const ORG_CENTERS_UNASSIGNED_LABEL = "Sin centro asignado";

export const ORG_CENTERS_EMPTY_TITLE = "Sin centros todavía";

export const ORG_CENTERS_EMPTY_BODY =
    "Añade al menos un centro en Ajustes para comparar sedes y ver quién requiere atención.";

export const ORG_CENTERS_EMPTY_SETTINGS = "Ir a Ajustes";

export const ORG_CENTERS_TOTAL_LABEL = "Total";

export const ORG_CENTERS_NO_MANAGER = "Sin responsable";

export const ORG_CENTERS_NO_TRAINER = "sin entrenador";

export const ORG_SIDEBAR_VER_ALL_CENTERS = "Ver todos";

export const ORG_SIDEBAR_MAX_CENTER_ROWS = 6;

export const ORG_CENTERS_COL_CLIENTS = "Clientes";
export const ORG_CENTERS_COL_ATTENTION = "En atención";
export const ORG_CENTERS_COL_WITHOUT_TRAINER = "Sin entrenador";
export const ORG_CENTERS_COL_INACTIVE_14D = "Sin entrenar 14 días";

export function orgCompanyClientsFilteredPath(params: {
    vista?: OrgClientView;
    centro?: number | null;
}): string {
    const search = new URLSearchParams();
    if (params.vista != null && params.vista !== "todos") {
        search.set("vista", params.vista);
    }
    if (params.centro != null) {
        search.set("centro", String(params.centro));
    }
    const query = search.toString();
    return query.length > 0 ? `${orgCompanyClientsPath()}?${query}` : orgCompanyClientsPath();
}

export function orgCenterRowLabel(row: Pick<SupervisionCenterRow, "gym_id" | "gym_name">): string {
    if (row.gym_name === ORG_CENTERS_TOTAL_LABEL) return ORG_CENTERS_TOTAL_LABEL;
    if (row.gym_id == null) return ORG_CENTERS_UNASSIGNED_LABEL;
    return row.gym_name ?? "";
}

export function orgCenterManagerTitle(managers: readonly SupervisionCenterManager[]): string {
    return managers.map((person) => `${person.nombre} ${person.apellidos}`.trim()).join(", ");
}

export function orgCenterManagerDisplay(managers: readonly SupervisionCenterManager[]): {
    label: string;
    title: string | undefined;
} {
    if (managers.length === 0) {
        return { label: ORG_CENTERS_NO_MANAGER, title: undefined };
    }
    const sorted = [...managers].sort((a, b) =>
        `${a.apellidos} ${a.nombre}`.localeCompare(`${b.apellidos} ${b.nombre}`, "es"),
    );
    const first = sorted[0]!;
    const label =
        sorted.length === 1
            ? `${first.nombre} ${first.apellidos}`.trim()
            : `${first.nombre} ${first.apellidos}`.trim() + ` +${sorted.length - 1}`;
    return { label, title: orgCenterManagerTitle(sorted) };
}

/** Conteo de cola de atención (spec 19 §3.6 — columna propia, sin mezclar sin entrenador). */
export function centerAttentionCountCell(
    metrics: Pick<SupervisionCenterMetrics, "attention_count" | "without_trainer_count">,
): SupervisionMetricFigure {
    const attention = metrics.attention_count;
    const tone = supervisionAttentionTone(attention, metrics.without_trainer_count > 0);
    return { value: String(attention), tone };
}

export function centerWithoutTrainerCell(
    metrics: Pick<SupervisionCenterMetrics, "without_trainer_count" | "attention_count">,
): SupervisionMetricFigure {
    const count = metrics.without_trainer_count;
    const tone = count > 0 ? "warning" : "neutral";
    return { value: String(count), tone };
}

export function centerInactive14dCell(
    metrics: Pick<SupervisionCenterMetrics, "inactive_14d_count">,
): SupervisionMetricFigure {
    const count = metrics.inactive_14d_count;
    return { value: String(count), tone: count > 0 ? "attention" : "neutral" };
}

export function orgCenterAttentionAriaLabel(count: number): string {
    return `${count} clientes requieren atención`;
}
