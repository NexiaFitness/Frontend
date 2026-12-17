/**
 * athleteProgressBodyRead.ts — Tests físicos y composición corporal read-only para V10 atleta (C5).
 * Contexto: la dirección de mejora (lower_is_better) la decide el backend; aquí solo se agrupa.
 */

import type { ClientProgress } from "../../types/progress";
import type { PhysicalTestResultOut } from "../../types/testing";

export interface AthleteTestHistoryPoint {
    dateIso: string;
    value: number;
}

export interface AthletePhysicalTestCard {
    testKey: string;
    testName: string;
    unit: string;
    latestValue: number;
    latestDateIso: string;
    lowerIsBetter: boolean;
    /** Diferencia con el resultado anterior; null si solo hay uno. */
    delta: number | null;
    /** true mejora, false empeora, null sin comparación o sin cambio. */
    improved: boolean | null;
    /** Orden cronológico ascendente (para la línea). */
    history: AthleteTestHistoryPoint[];
}

export interface AthleteBodySnapshot {
    dateIso: string;
    weightKg: number | null;
    imc: number | null;
    bodyFatPercentage: number | null;
}

function roundMetric(value: number): number {
    return Math.round(value * 100) / 100;
}

function testKeyOf(result: PhysicalTestResultOut): string {
    if (result.test_id != null) return `id:${result.test_id}`;
    return `name:${result.test_name ?? ""}`;
}

export function buildAthletePhysicalTestCards(
    results: PhysicalTestResultOut[] | undefined,
): AthletePhysicalTestCard[] {
    if (!results?.length) return [];
    const groups = new Map<string, PhysicalTestResultOut[]>();
    for (const result of results) {
        const key = testKeyOf(result);
        const bucket = groups.get(key);
        if (bucket) bucket.push(result);
        else groups.set(key, [result]);
    }

    const cards: AthletePhysicalTestCard[] = [];
    for (const [testKey, group] of groups) {
        const ordered = [...group].sort(
            (a, b) => a.test_date.localeCompare(b.test_date) || a.id - b.id,
        );
        const latest = ordered[ordered.length - 1];
        const previous = ordered.length > 1 ? ordered[ordered.length - 2] : null;
        const delta = previous ? roundMetric(latest.value - previous.value) : null;
        const lowerIsBetter = latest.lower_is_better === true;
        let improved: boolean | null = null;
        if (delta != null && delta !== 0) {
            improved = lowerIsBetter ? delta < 0 : delta > 0;
        }
        cards.push({
            testKey,
            testName:
                latest.test_name?.trim() ||
                (latest.test_id != null ? `Test #${latest.test_id}` : "Test"),
            unit: latest.unit,
            latestValue: latest.value,
            latestDateIso: latest.test_date,
            lowerIsBetter,
            delta,
            improved,
            history: ordered.map((r) => ({ dateIso: r.test_date, value: r.value })),
        });
    }
    return cards.sort((a, b) => b.latestDateIso.localeCompare(a.latestDateIso));
}

/** Peso e IMC del alta en la ficha; useClientProgress lo pinta como punto de la gráfica. */
export interface AthleteBodyBaseline {
    dateIso: string | null | undefined;
    weightKg: number | null | undefined;
    imc: number | null | undefined;
}

/**
 * Última medición con al menos una métrica, sobre la misma serie que la gráfica de peso
 * (historial + alta). Ante la misma fecha gana el registro del historial. null si no hay ninguna.
 */
export function buildAthleteBodySnapshot(
    records: ClientProgress[] | undefined,
    baseline?: AthleteBodyBaseline | null,
): AthleteBodySnapshot | null {
    const candidates: AthleteBodySnapshot[] = (records ?? [])
        .filter((r) => r.peso != null || r.imc != null || r.body_fat_percentage != null)
        .map((r) => ({
            dateIso: r.fecha_registro,
            weightKg: r.peso,
            imc: r.imc,
            bodyFatPercentage: r.body_fat_percentage ?? null,
        }));
    if (
        baseline?.dateIso &&
        (baseline.weightKg != null || baseline.imc != null) &&
        !candidates.some((c) => c.dateIso === baseline.dateIso)
    ) {
        candidates.push({
            dateIso: baseline.dateIso,
            weightKg: baseline.weightKg ?? null,
            imc: baseline.imc ?? null,
            bodyFatPercentage: null,
        });
    }
    if (candidates.length === 0) return null;
    return candidates.sort((a, b) => b.dateIso.localeCompare(a.dateIso))[0];
}
