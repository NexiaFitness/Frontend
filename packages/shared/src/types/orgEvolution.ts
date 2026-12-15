/**
 * orgEvolution.ts — Rangos y las tres líneas de Estadísticas.
 * La ventana de 28 días que acaba ayer sigue siendo la fila cerrada.
 * Un valor null corta la línea. No es un cero.
 */

export type OrgEvolutionRange = "28d" | "3m" | "6m" | "1y" | "all" | "custom";

export interface OrgSeriesPoint {
    start: string;
    end: string;
    value: number | null;
    completed: number | null;
    due: number | null;
    count: number | null;
}

export interface OrgEvolution {
    range: OrgEvolutionRange;
    start: string;
    end: string;
    series_from: string | null;
    live: boolean;
    compares: boolean;
    closed: boolean;
    compliance_status: "insufficient" | "value" | null;
    compliance_completed: number | null;
    compliance_due: number | null;
    compliance_delta: string;
    satisfaction_average: number | null;
    satisfaction_count: number | null;
    satisfaction_delta: string;
    active_clients: number | null;
    joined_count: number | null;
    reactivated_count: number | null;
    left_count: number | null;
    census_complete: boolean;
    census_delta: string;
    clients: OrgSeriesPoint[];
    service_weeks: OrgSeriesPoint[];
    service_months: OrgSeriesPoint[];
    work_weeks: OrgSeriesPoint[];
}

const RANGES = new Set<OrgEvolutionRange>(["28d", "3m", "6m", "1y", "all", "custom"]);

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readDay(value: unknown): string | null {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    return value;
}

function readOptionalDay(value: unknown): string | null | undefined {
    if (value == null) return null;
    return readDay(value) ?? undefined;
}

function readCount(value: unknown): number | null {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return null;
    return value;
}

function readOptionalCount(value: unknown): number | null | undefined {
    if (value == null) return null;
    return readCount(value) ?? undefined;
}

function readOptionalNumber(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    return value;
}

function readText(value: unknown): string | undefined {
    return typeof value === "string" ? value : undefined;
}

function readPoint(value: unknown): OrgSeriesPoint | null {
    if (!isRecord(value)) return null;
    const start = readDay(value.start);
    const end = readDay(value.end);
    const point = readOptionalNumber(value.value);
    const completed = readOptionalCount(value.completed);
    const due = readOptionalCount(value.due);
    const count = readOptionalCount(value.count);
    if (
        start == null ||
        end == null ||
        point === undefined ||
        completed === undefined ||
        due === undefined ||
        count === undefined
    ) {
        return null;
    }
    return { start, end, value: point, completed, due, count };
}

function readPoints(value: unknown): OrgSeriesPoint[] | null {
    if (!Array.isArray(value)) return null;
    const points: OrgSeriesPoint[] = [];
    for (const item of value) {
        const point = readPoint(item);
        if (point == null) return null;
        points.push(point);
    }
    return points;
}

export function parseOrgEvolution(data: unknown): OrgEvolution | null {
    if (!isRecord(data)) return null;
    const range = data.range;
    if (typeof range !== "string" || !RANGES.has(range as OrgEvolutionRange)) return null;
    const start = readDay(data.start);
    const end = readDay(data.end);
    const seriesFrom = readOptionalDay(data.series_from);
    if (start == null || end == null || seriesFrom === undefined) return null;
    if (typeof data.live !== "boolean" || typeof data.compares !== "boolean" || typeof data.closed !== "boolean") {
        return null;
    }
    if (typeof data.census_complete !== "boolean") return null;
    const status = data.compliance_status;
    if (status != null && status !== "insufficient" && status !== "value") return null;
    const completed = readOptionalCount(data.compliance_completed);
    const due = readOptionalCount(data.compliance_due);
    const ratings = readOptionalCount(data.satisfaction_count);
    const average = readOptionalNumber(data.satisfaction_average);
    const active = readOptionalCount(data.active_clients);
    const joined = readOptionalCount(data.joined_count);
    const reactivated = readOptionalCount(data.reactivated_count);
    const left = readOptionalCount(data.left_count);
    const complianceDelta = readText(data.compliance_delta);
    const satisfactionDelta = readText(data.satisfaction_delta);
    const censusDelta = readText(data.census_delta);
    const clients = readPoints(data.clients);
    const weeks = readPoints(data.service_weeks);
    const months = readPoints(data.service_months);
    const work = readPoints(data.work_weeks);
    if (
        completed === undefined ||
        due === undefined ||
        ratings === undefined ||
        average === undefined ||
        active === undefined ||
        joined === undefined ||
        reactivated === undefined ||
        left === undefined ||
        complianceDelta == null ||
        satisfactionDelta == null ||
        censusDelta == null ||
        clients == null ||
        weeks == null ||
        months == null ||
        work == null
    ) {
        return null;
    }
    return {
        range: range as OrgEvolutionRange,
        start,
        end,
        series_from: seriesFrom,
        live: data.live,
        compares: data.compares,
        closed: data.closed,
        compliance_status: status ?? null,
        compliance_completed: completed,
        compliance_due: due,
        compliance_delta: complianceDelta,
        satisfaction_average: average,
        satisfaction_count: ratings,
        satisfaction_delta: satisfactionDelta,
        active_clients: active,
        joined_count: joined,
        reactivated_count: reactivated,
        left_count: left,
        census_complete: data.census_complete,
        census_delta: censusDelta,
        clients,
        service_weeks: weeks,
        service_months: months,
        work_weeks: work,
    };
}
