/**
 * orgCompare.ts — Filas de la comparación de Estadísticas.
 * En empresa, un centro. En un centro, un entrenador. Bajo el suelo, null.
 */

import type { OrgEvolutionRange } from "./orgEvolution";

export type OrgCompareSubject = "centers" | "trainers";

export interface OrgCompareRow {
    id: number | null;
    name: string;
    active_clients: number | null;
    active_delta: string;
    compliance_status: "insufficient" | "value" | null;
    compliance_completed: number | null;
    compliance_due: number | null;
    compliance_delta: string;
    satisfaction_average: number | null;
    satisfaction_count: number | null;
    satisfaction_delta: string;
}

export interface OrgCompare {
    range: OrgEvolutionRange;
    start: string;
    end: string;
    subject: OrgCompareSubject;
    live: boolean;
    compares: boolean;
    rows: OrgCompareRow[];
}

const RANGES = new Set<OrgEvolutionRange>(["28d", "3m", "6m", "1y", "all", "custom"]);
const SUBJECTS = new Set<OrgCompareSubject>(["centers", "trainers"]);

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readDay(value: unknown): string | null {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    return value;
}

function readText(value: unknown): string | undefined {
    return typeof value === "string" ? value : undefined;
}

function readCount(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return undefined;
    return value;
}

function readScore(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    return value;
}

function readRow(value: unknown): OrgCompareRow | null {
    if (!isRecord(value)) return null;
    const name = readText(value.name);
    const active = readCount(value.active_clients);
    const completed = readCount(value.compliance_completed);
    const due = readCount(value.compliance_due);
    const average = readScore(value.satisfaction_average);
    const ratings = readCount(value.satisfaction_count);
    const activeDelta = readText(value.active_delta);
    const complianceDelta = readText(value.compliance_delta);
    const satisfactionDelta = readText(value.satisfaction_delta);
    const status = value.compliance_status;
    const id = value.id;
    if (name == null || name.trim() === "") return null;
    if (active === undefined || completed === undefined || due === undefined) return null;
    if (average === undefined || ratings === undefined) return null;
    if (activeDelta == null || complianceDelta == null || satisfactionDelta == null) return null;
    if (status != null && status !== "insufficient" && status !== "value") return null;
    if (status === "value" && (completed == null || due == null)) return null;
    if (status === "insufficient" && (completed != null || due != null)) return null;
    if (id != null && (typeof id !== "number" || !Number.isInteger(id))) return null;
    return {
        id: id ?? null,
        name,
        active_clients: active,
        active_delta: activeDelta,
        compliance_status: status ?? null,
        compliance_completed: completed,
        compliance_due: due,
        compliance_delta: complianceDelta,
        satisfaction_average: average,
        satisfaction_count: ratings,
        satisfaction_delta: satisfactionDelta,
    };
}

export function parseOrgCompare(data: unknown): OrgCompare | null {
    if (!isRecord(data)) return null;
    const range = data.range;
    const subject = data.subject;
    const start = readDay(data.start);
    const end = readDay(data.end);
    if (typeof range !== "string" || !RANGES.has(range as OrgEvolutionRange)) return null;
    if (typeof subject !== "string" || !SUBJECTS.has(subject as OrgCompareSubject)) return null;
    if (start == null || end == null) return null;
    if (typeof data.live !== "boolean" || typeof data.compares !== "boolean") return null;
    if (!Array.isArray(data.rows)) return null;
    const rows: OrgCompareRow[] = [];
    for (const item of data.rows) {
        const row = readRow(item);
        if (row == null) return null;
        rows.push(row);
    }
    return {
        range: range as OrgEvolutionRange,
        start,
        end,
        subject: subject as OrgCompareSubject,
        live: data.live,
        compares: data.compares,
        rows,
    };
}
