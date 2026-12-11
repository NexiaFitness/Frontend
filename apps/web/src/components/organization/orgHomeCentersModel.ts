/**
 * orgHomeCentersModel.ts — Selección y conteos del bloque Tus centros (sin UI).
 */

import type { SupervisionCenterRow, SupervisionTrainer } from "@nexia/shared";
import { ORG_HOME_MAX_CENTER_CARDS } from "./orgHomeCentersPresentation";

export function assignableCenterRows(rows: readonly SupervisionCenterRow[]): SupervisionCenterRow[] {
    return rows.filter((row) => row.gym_id != null && row.gym_name != null);
}

export function sortCentersByAttention(rows: readonly SupervisionCenterRow[]): SupervisionCenterRow[] {
    return [...rows].sort((a, b) => {
        const byAttention = b.attention_count - a.attention_count;
        if (byAttention !== 0) return byAttention;
        const nameA = a.gym_name ?? "";
        const nameB = b.gym_name ?? "";
        return nameA.localeCompare(nameB, "es") || (a.gym_id ?? 0) - (b.gym_id ?? 0);
    });
}

export function pickHomeCenterCards(
    rows: readonly SupervisionCenterRow[],
    max = ORG_HOME_MAX_CENTER_CARDS,
): { preview: SupervisionCenterRow[]; totalAssignable: number; showSeeAll: boolean } {
    const assignable = sortCentersByAttention(assignableCenterRows(rows));
    const totalAssignable = assignable.length;
    const preview = assignable.slice(0, max);
    return {
        preview,
        totalAssignable,
        showSeeAll: totalAssignable > max,
    };
}

/** Entrenadores que cubren la sede (misma noción que Equipo filtrado por cobertura). */
export function trainerCountForGym(trainers: readonly SupervisionTrainer[], gymId: number): number {
    return trainers.filter(
        (person) => person.role === "trainer" && (person.access_all_gyms || person.gym_ids.includes(gymId)),
    ).length;
}

/** Inicio empresa: al menos dos sedes asignables para que el bloque aporte contexto. */
export function shouldShowHomeCentersBlock(visibleGymCount: number, isCenterScope: boolean, canAccessCompanyShell: boolean): boolean {
    if (isCenterScope || !canAccessCompanyShell) return false;
    return visibleGymCount >= 2;
}