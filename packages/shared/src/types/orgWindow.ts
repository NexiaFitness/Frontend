/**
 * orgWindow.ts — Ventana cerrada de 28 días que acaba ayer.
 * Hoy no entra. Un día que falta es null, no un cero.
 */

export interface OrgWindow {
    start: string;
    end: string;
    closed: boolean;
    compliance_status: "insufficient" | "value" | null;
    compliance_completed: number | null;
    compliance_due: number | null;
    satisfaction_average: number | null;
    satisfaction_count: number | null;
    active_clients: number | null;
    joined_count: number | null;
    reactivated_count: number | null;
    left_count: number | null;
    census_complete: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readDay(value: unknown): string | null {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    return value;
}

function readCount(value: unknown): number | null {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return null;
    return value;
}

function readOptionalCount(value: unknown): number | null | undefined {
    if (value == null) return null;
    return readCount(value) ?? undefined;
}

function readOptionalAverage(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    return value;
}

export function parseOrgWindow(data: unknown): OrgWindow | null {
    if (!isRecord(data)) return null;
    const start = readDay(data.start);
    const end = readDay(data.end);
    if (start == null || end == null || typeof data.closed !== "boolean") return null;
    if (typeof data.census_complete !== "boolean") return null;
    const status = data.compliance_status;
    if (status != null && status !== "insufficient" && status !== "value") return null;
    const completed = readOptionalCount(data.compliance_completed);
    const due = readOptionalCount(data.compliance_due);
    const ratings = readOptionalCount(data.satisfaction_count);
    const average = readOptionalAverage(data.satisfaction_average);
    const active = readOptionalCount(data.active_clients);
    const joined = readOptionalCount(data.joined_count);
    const reactivated = readOptionalCount(data.reactivated_count);
    const left = readOptionalCount(data.left_count);
    if (
        completed === undefined ||
        due === undefined ||
        ratings === undefined ||
        average === undefined ||
        active === undefined ||
        joined === undefined ||
        reactivated === undefined ||
        left === undefined
    ) {
        return null;
    }
    if (data.closed && (status == null || active == null || completed == null || due == null)) {
        return null;
    }
    return {
        start,
        end,
        closed: data.closed,
        compliance_status: status ?? null,
        compliance_completed: completed,
        compliance_due: due,
        satisfaction_average: average,
        satisfaction_count: ratings,
        active_clients: active,
        joined_count: joined,
        reactivated_count: reactivated,
        left_count: left,
        census_complete: data.census_complete,
    };
}
