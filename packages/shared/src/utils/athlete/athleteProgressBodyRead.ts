/**
 * athleteProgressBodyRead.ts — Filas read-only de medidas y tests para V10 atleta (C5).
 */

import type { ClientProgress } from "../../types/progress";
import type { PhysicalTestResultOut } from "../../types/testing";

export interface AthleteBodyMeasurementRow {
    id: number;
    dateIso: string;
    metricLine: string;
    notes: string | null;
}

export interface AthletePhysicalTestRow {
    id: number;
    dateIso: string;
    testName: string;
    valueLine: string;
}

export function buildAthleteBodyMeasurementRows(
    records: ClientProgress[] | undefined,
): AthleteBodyMeasurementRow[] {
    if (!records?.length) return [];
    return [...records]
        .sort((a, b) => b.fecha_registro.localeCompare(a.fecha_registro))
        .map((record) => {
            const parts: string[] = [];
            if (record.peso != null) parts.push(`${record.peso} kg`);
            if (record.imc != null) parts.push(`IMC ${record.imc}`);
            if (record.body_fat_percentage != null) {
                parts.push(`${record.body_fat_percentage}% grasa`);
            }
            return {
                id: record.id,
                dateIso: record.fecha_registro,
                metricLine: parts.length > 0 ? parts.join(" · ") : "Medición registrada",
                notes: record.notas?.trim() ? record.notas.trim() : null,
            };
        });
}

export function buildAthletePhysicalTestRows(
    results: PhysicalTestResultOut[] | undefined,
): AthletePhysicalTestRow[] {
    if (!results?.length) return [];
    return [...results]
        .sort((a, b) => b.test_date.localeCompare(a.test_date))
        .map((result) => {
            const name =
                result.test_name?.trim() ||
                (result.test_id != null ? `Test #${result.test_id}` : "Test");
            const valueLine = `${result.value} ${result.unit}`.trim();
            return {
                id: result.id,
                dateIso: result.test_date,
                testName: name,
                valueLine,
            };
        });
}