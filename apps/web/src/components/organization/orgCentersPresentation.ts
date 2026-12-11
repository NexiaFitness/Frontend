/**
 * orgCentersPresentation.ts — Pantalla comparativa de centros (bloque 4).
 */

import type { SupervisionCenterManager, SupervisionCenterRow } from "@nexia/shared";

export const ORG_CENTERS_TITLE = "Centros";

export const ORG_CENTERS_UNASSIGNED_LABEL = "Sin centro asignado";

export const ORG_CENTERS_EMPTY_TITLE = "Sin centros todavía";

export const ORG_CENTERS_EMPTY_BODY =
    "Añade al menos un centro en Ajustes para comparar sedes y ver quién requiere atención.";

export const ORG_CENTERS_EMPTY_SETTINGS = "Ir a Ajustes";

export const ORG_CENTERS_TOTAL_LABEL = "Total";

export const ORG_CENTERS_NO_MANAGER = "Sin responsable";

export const ORG_SIDEBAR_VER_ALL_CENTERS = "Ver todos";

export const ORG_SIDEBAR_MAX_CENTER_ROWS = 6;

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

export function orgCenterAttentionAriaLabel(count: number): string {
    return `${count} clientes requieren atención`;
}