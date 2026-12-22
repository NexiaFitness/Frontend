/**
 * orgCompare.ts — Filas de la comparación de Estadísticas.
 * En empresa, un centro. En un centro, un entrenador. Bajo el suelo, null.
 */

import { readClientChange, type OrgClientChange } from "./orgClientChange";
import type { OrgEvolutionRange } from "./orgEvolution";
import type { OrgPortfolioRetentionStatus } from "./orgPortfolio";

export type OrgCompareSubject = "centers" | "trainers";

export interface OrgCompareWeek {
    start: string;
    end: string;
    compliance_status: "insufficient" | "value";
    compliance_completed: number | null;
    compliance_due: number | null;
}

export interface OrgCompareRow {
    id: number | null;
    name: string;
    /** Centro cerrado después: tuvo clientes en el periodo y ya no tiene página. */
    archived: boolean;
    active_clients: number | null;
    active_delta: string;
    client_change: OrgClientChange | null;
    compliance_status: "insufficient" | "value" | null;
    compliance_completed: number | null;
    compliance_due: number | null;
    compliance_delta: string;
    satisfaction_average: number | null;
    satisfaction_count: number | null;
    satisfaction_delta: string;
    retention_status: OrgPortfolioRetentionStatus | null;
    retention_retained: number | null;
    retention_base: number | null;
    retention_delta: string;
    retained_same_trainer: number | null;
    low_ratings_open_count: number;
    clients_without_next_session: number | null;
    compliance_weeks: OrgCompareWeek[];
    sessions_per_client_status: "insufficient" | "value" | null;
    sessions_per_client: number | null;
    sessions_per_client_completed: number | null;
    sessions_per_client_base: number | null;
}

export interface OrgCompare {
    range: OrgEvolutionRange;
    start: string;
    end: string;
    subject: OrgCompareSubject;
    live: boolean;
    compares: boolean;
    history_since: string | null;
    /** Solo con entrenadores: activos sin entrenador al acabar el periodo. */
    clients_without_trainer: number | null;
    rows: OrgCompareRow[];
}

const RANGES = new Set<OrgEvolutionRange>(["28d", "3m", "6m", "1y", "all", "custom"]);
const SUBJECTS = new Set<OrgCompareSubject>(["centers", "trainers"]);
const RETENTION = new Set<OrgPortfolioRetentionStatus>(["insufficient", "value", "no_history"]);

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

function readWeek(value: unknown): OrgCompareWeek | null {
    if (!isRecord(value)) return null;
    const start = readDay(value.start);
    const end = readDay(value.end);
    const status = value.compliance_status;
    const completed = readCount(value.compliance_completed);
    const due = readCount(value.compliance_due);
    if (start == null || end == null) return null;
    if (status !== "insufficient" && status !== "value") return null;
    if (completed === undefined || due === undefined) return null;
    return {
        start,
        end,
        compliance_status: status,
        compliance_completed: completed,
        compliance_due: due,
    };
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
    const clientChange = readClientChange(value.client_change);
    const retentionStatus = value.retention_status;
    const retained = readCount(value.retention_retained);
    const base = readCount(value.retention_base);
    const retentionDelta = readText(value.retention_delta) ?? "";
    const sameTrainer = readCount(value.retained_same_trainer);
    const lowRatings = readCount(value.low_ratings_open_count);
    const withoutNext = readCount(value.clients_without_next_session);
    const sessionsStatus = value.sessions_per_client_status;
    let sessionsPerClient: number | null = null;
    if (value.sessions_per_client != null) {
        if (typeof value.sessions_per_client !== "number") return null;
        sessionsPerClient = value.sessions_per_client;
    }
    let sessionsCompleted: number | null = null;
    if (value.sessions_per_client_completed != null) {
        const parsed = readCount(value.sessions_per_client_completed);
        if (parsed === undefined) return null;
        sessionsCompleted = parsed;
    }
    let sessionsBase: number | null = null;
    if (value.sessions_per_client_base != null) {
        const parsed = readCount(value.sessions_per_client_base);
        if (parsed === undefined) return null;
        sessionsBase = parsed;
    }
    if (name == null || name.trim() === "") return null;
    if (active === undefined || completed === undefined || due === undefined) return null;
    if (average === undefined || ratings === undefined) return null;
    if (clientChange === undefined) return null;
    if (activeDelta == null || complianceDelta == null || satisfactionDelta == null) return null;
    if (status != null && status !== "insufficient" && status !== "value") return null;
    if (status === "value" && (completed == null || due == null)) return null;
    if (status === "insufficient" && (completed != null || due != null)) return null;
    if (id != null && (typeof id !== "number" || !Number.isInteger(id))) return null;
    if (
        retentionStatus != null &&
        (typeof retentionStatus !== "string" || !RETENTION.has(retentionStatus as OrgPortfolioRetentionStatus))
    ) {
        return null;
    }
    if (retained === undefined || base === undefined) return null;
    if (lowRatings == null) return null;
    if (withoutNext === undefined) return null;
    if (
        sessionsStatus != null &&
        sessionsStatus !== "insufficient" &&
        sessionsStatus !== "value"
    ) {
        return null;
    }
    if (!Array.isArray(value.compliance_weeks)) return null;
    const compliance_weeks: OrgCompareWeek[] = [];
    for (const week of value.compliance_weeks) {
        const parsed = readWeek(week);
        if (parsed == null) return null;
        compliance_weeks.push(parsed);
    }
    return {
        id: id ?? null,
        name,
        archived: value.archived === true,
        active_clients: active,
        active_delta: activeDelta,
        client_change: clientChange,
        compliance_status: status ?? null,
        compliance_completed: completed,
        compliance_due: due,
        compliance_delta: complianceDelta,
        satisfaction_average: average,
        satisfaction_count: ratings,
        satisfaction_delta: satisfactionDelta,
        retention_status: (retentionStatus as OrgPortfolioRetentionStatus) ?? null,
        retention_retained: retained,
        retention_base: base,
        retention_delta: retentionDelta,
        retained_same_trainer: sameTrainer ?? null,
        low_ratings_open_count: lowRatings,
        clients_without_next_session: withoutNext,
        compliance_weeks,
        sessions_per_client_status: (sessionsStatus as "insufficient" | "value") ?? null,
        sessions_per_client: sessionsPerClient,
        sessions_per_client_completed: sessionsCompleted,
        sessions_per_client_base: sessionsBase,
    };
}

export function parseOrgCompare(data: unknown): OrgCompare | null {
    if (!isRecord(data)) return null;
    const range = data.range;
    const subject = data.subject;
    const start = readDay(data.start);
    const end = readDay(data.end);
    const historySince = readOptionalDay(data.history_since);
    const withoutTrainer = readCount(data.clients_without_trainer);
    if (typeof range !== "string" || !RANGES.has(range as OrgEvolutionRange)) return null;
    if (typeof subject !== "string" || !SUBJECTS.has(subject as OrgCompareSubject)) return null;
    if (start == null || end == null || historySince === undefined) return null;
    if (withoutTrainer === undefined) return null;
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
        history_since: historySince,
        clients_without_trainer: withoutTrainer,
        rows,
    };
}