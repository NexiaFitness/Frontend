/**
 * orgCompareSelection.ts — De 2 a 4 centros o entrenadores, guardados en la URL.
 * Contexto: comparador de Estadísticas. La URL lleva los id unidos con un guion: «12-40-7».
 * Notas de mantenimiento: un id que ya no está en la tabla se ignora; no se rompe el enlace.
 * @author Frontend Team
 * @since 9.0.0
 */

export const ORG_COMPARE_MIN = 2;
export const ORG_COMPARE_MAX = 4;

export function parseCompareSelection(raw: string | null, available: ReadonlyArray<number>): number[] {
    if (raw == null) return [];
    const found: number[] = [];
    for (const part of raw.split("-")) {
        const id = /^\d+$/.test(part) ? Number(part) : null;
        if (id == null || !available.includes(id) || found.includes(id)) continue;
        found.push(id);
        if (found.length === ORG_COMPARE_MAX) break;
    }
    return found;
}

export function serializeCompareSelection(ids: ReadonlyArray<number>): string {
    return ids.join("-");
}

export function canCompareSelection(ids: ReadonlyArray<number>): boolean {
    return ids.length >= ORG_COMPARE_MIN && ids.length <= ORG_COMPARE_MAX;
}

/** Quita el id si estaba. Si no estaba, lo añade mientras quede sitio. */
export function toggleCompareSelection(ids: ReadonlyArray<number>, id: number): number[] {
    if (ids.includes(id)) return ids.filter((item) => item !== id);
    return ids.length >= ORG_COMPARE_MAX ? [...ids] : [...ids, id];
}
