/**
 * orgPortfolio.ts — Cartera en vivo para Estadísticas (spec 19).
 */

import { readClientChange, type OrgClientChange } from "./orgClientChange";
import type { OrgEvolutionRange } from "./orgEvolution";

export type OrgPortfolioRetentionStatus = "insufficient" | "value" | "no_history";

export interface OrgPortfolioRetention {
    retained: number | null;
    base: number | null;
    status: OrgPortfolioRetentionStatus;
    ratio: number | null;
    delta_points: string;
}

export interface OrgPortfolioMedian {
    status: "insufficient" | "value";
    median: number | null;
    sample: number;
}

export interface OrgPortfolioMonth {
    month: string;
    joined: number;
    reactivated: number;
    left: number;
}

export type OrgPortfolioLeaveReason =
    | "price"
    | "time"
    | "result"
    | "moved"
    | "health"
    | "other"
    | "prefer_not"
    | "unknown";

export interface OrgPortfolioLeaveReasonRow {
    reason: OrgPortfolioLeaveReason;
    count: number;
}

export interface OrgPortfolioToday {
    inactive_14d: number;
    joined_without_first_session_7d: number;
    feedback_unanswered: number;
    feedback_oldest_hours: number | null;
}

export interface OrgPortfolio {
    range: OrgEvolutionRange;
    start: string;
    end: string;
    live: boolean;
    compares: boolean;
    history_since: string | null;
    /** La web publicada aún lo lee. Lo nuevo sale de client_change.at_start. */
    active_at_start: number;
    active_at_end: number;
    paused_at_end: number;
    client_change: OrgClientChange | null;
    retention: OrgPortfolioRetention;
    median_tenure_days: OrgPortfolioMedian;
    months: OrgPortfolioMonth[];
    leave_reasons: OrgPortfolioLeaveReasonRow[];
    first_session_median_days: OrgPortfolioMedian;
    feedback_response_median_hours: OrgPortfolioMedian;
    today: OrgPortfolioToday;
}

const RANGES = new Set<OrgEvolutionRange>(["28d", "3m", "6m", "1y", "all", "custom"]);
const REASONS = new Set<OrgPortfolioLeaveReason>([
    "price",
    "time",
    "result",
    "moved",
    "health",
    "other",
    "prefer_not",
    "unknown",
]);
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

function readCount(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return undefined;
    return value;
}

function readText(value: unknown): string | undefined {
    return typeof value === "string" ? value : undefined;
}

function readMedian(value: unknown): OrgPortfolioMedian | null {
    if (!isRecord(value)) return null;
    const status = value.status;
    const sample = readCount(value.sample);
    const median = value.median;
    if (status !== "insufficient" && status !== "value") return null;
    if (sample == null) return null;
    if (median != null && (typeof median !== "number" || !Number.isFinite(median))) return null;
    return { status, median: median ?? null, sample };
}

function readRetention(value: unknown): OrgPortfolioRetention | null {
    if (!isRecord(value)) return null;
    const status = value.status;
    const delta = readText(value.delta_points);
    const retained = readCount(value.retained);
    const base = readCount(value.base);
    const ratio = value.ratio;
    if (typeof status !== "string" || !RETENTION.has(status as OrgPortfolioRetentionStatus)) return null;
    if (delta == null) return null;
    if (retained === undefined || base === undefined) return null;
    if (ratio != null && (typeof ratio !== "number" || !Number.isFinite(ratio))) return null;
    return {
        status: status as OrgPortfolioRetentionStatus,
        retained,
        base,
        ratio: ratio ?? null,
        delta_points: delta,
    };
}

function readMonth(value: unknown): OrgPortfolioMonth | null {
    if (!isRecord(value)) return null;
    const month = readText(value.month);
    const joined = readCount(value.joined);
    const reactivated = readCount(value.reactivated);
    const left = readCount(value.left);
    if (month == null || joined == null || reactivated == null || left == null) return null;
    return { month, joined, reactivated, left };
}

function readLeave(value: unknown): OrgPortfolioLeaveReasonRow | null {
    if (!isRecord(value)) return null;
    const reason = value.reason;
    const count = readCount(value.count);
    if (typeof reason !== "string" || !REASONS.has(reason as OrgPortfolioLeaveReason)) return null;
    if (count == null) return null;
    return { reason: reason as OrgPortfolioLeaveReason, count };
}

function readToday(value: unknown): OrgPortfolioToday | null {
    if (!isRecord(value)) return null;
    const inactive = readCount(value.inactive_14d);
    const joined = readCount(value.joined_without_first_session_7d);
    const feedback = readCount(value.feedback_unanswered);
    const oldest = value.feedback_oldest_hours;
    if (inactive == null || joined == null || feedback == null) return null;
    if (oldest != null && (typeof oldest !== "number" || !Number.isFinite(oldest))) return null;
    return {
        inactive_14d: inactive,
        joined_without_first_session_7d: joined,
        feedback_unanswered: feedback,
        feedback_oldest_hours: oldest ?? null,
    };
}

export function parseOrgPortfolio(data: unknown): OrgPortfolio | null {
    if (!isRecord(data)) return null;
    const range = data.range;
    if (typeof range !== "string" || !RANGES.has(range as OrgEvolutionRange)) return null;
    const start = readDay(data.start);
    const end = readDay(data.end);
    const historySince = readOptionalDay(data.history_since);
    if (start == null || end == null || historySince === undefined) return null;
    if (typeof data.live !== "boolean" || typeof data.compares !== "boolean") return null;
    const activeStart = readCount(data.active_at_start);
    const activeEnd = readCount(data.active_at_end);
    const pausedEnd = readCount(data.paused_at_end);
    const clientChange = readClientChange(data.client_change);
    const retention = readRetention(data.retention);
    const tenure = readMedian(data.median_tenure_days);
    const firstSession = readMedian(data.first_session_median_days);
    const feedback = readMedian(data.feedback_response_median_hours);
    const today = readToday(data.today);
    if (
        activeStart == null ||
        activeEnd == null ||
        pausedEnd == null ||
        clientChange === undefined ||
        retention == null ||
        tenure == null ||
        firstSession == null ||
        feedback == null ||
        today == null ||
        !Array.isArray(data.months) ||
        !Array.isArray(data.leave_reasons)
    ) {
        return null;
    }
    const months: OrgPortfolioMonth[] = [];
    for (const item of data.months) {
        const row = readMonth(item);
        if (row == null) return null;
        months.push(row);
    }
    const leave_reasons: OrgPortfolioLeaveReasonRow[] = [];
    for (const item of data.leave_reasons) {
        const row = readLeave(item);
        if (row == null) return null;
        leave_reasons.push(row);
    }
    return {
        range: range as OrgEvolutionRange,
        start,
        end,
        live: data.live,
        compares: data.compares,
        history_since: historySince,
        active_at_start: activeStart,
        active_at_end: activeEnd,
        paused_at_end: pausedEnd,
        client_change: clientChange,
        retention,
        median_tenure_days: tenure,
        months,
        leave_reasons,
        first_session_median_days: firstSession,
        feedback_response_median_hours: feedback,
        today,
    };
}