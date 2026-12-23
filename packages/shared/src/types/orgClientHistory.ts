/**
 * orgClientHistory.ts — Ficha de cliente del portal empresa (F5).
 */

import { readServiceStatus, type ServiceStatus } from "./clientRelationship";
import {
    SUPERVISION_REASON_CODES,
    type SupervisionAdherenceStatus,
    type SupervisionComplianceStatus,
    type SupervisionReasonCode,
    type SupervisionSeverity,
} from "./orgSupervision";

export type OrgClientHistoryEventType =
    | "joined"
    | "reactivated"
    | "left"
    | "gym_changed"
    | "trainer_changed"
    | "paused"
    | "resumed";

export interface OrgClientHistoryEvent {
    occurred_at: string;
    event_type: OrgClientHistoryEventType;
    left_reason: string | null;
    gym_name: string | null;
    gym_name_from: string | null;
    trainer_name: string | null;
    trainer_name_from: string | null;
}

export interface OrgClientHistoryWeek {
    start: string;
    end: string;
    compliance_status: SupervisionComplianceStatus;
    compliance_completed: number | null;
    compliance_due: number | null;
}

export interface OrgClientHistoryRating {
    rating: number;
    rated_on: string;
    followed_up: boolean;
}

export interface OrgClientHistoryUpcomingSession {
    session_on: string;
    status: string;
    kind: "training" | "standalone";
}

/** El mismo motivo que enseña la lista de clientes. */
export interface OrgClientReason {
    code: SupervisionReasonCode;
    severity: SupervisionSeverity;
}

export interface OrgClientHistory {
    client_id: number;
    nombre: string;
    apellidos: string;
    is_active: boolean;
    service_status: ServiceStatus;
    trainer_id: number | null;
    trainer_nombre: string | null;
    trainer_apellidos: string | null;
    home_gym_id: number | null;
    home_gym_name: string | null;
    last_completed_on: string | null;
    next_session_on: string | null;
    adherence_status: SupervisionAdherenceStatus;
    adherence_ratio: number | null;
    adherence_completed: number;
    adherence_due: number;
    satisfaction_rating: number | null;
    satisfaction_on: string | null;
    inactive_14d: boolean;
    reason: OrgClientReason | null;
    with_company_since: string | null;
    first_session_on: string | null;
    /** Lo más reciente primero. */
    events: OrgClientHistoryEvent[];
    compliance_weeks: OrgClientHistoryWeek[];
    ratings: OrgClientHistoryRating[];
    upcoming_sessions: OrgClientHistoryUpcomingSession[];
}

const EVENT_TYPES = new Set<OrgClientHistoryEventType>([
    "joined",
    "reactivated",
    "left",
    "gym_changed",
    "trainer_changed",
    "paused",
    "resumed",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readDay(value: unknown): string | null {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    return value;
}

function readIso(value: unknown): string | null {
    if (typeof value !== "string" || value.length < 10) return null;
    return value;
}

function readCount(value: unknown): number | undefined {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return undefined;
    return value;
}

function readReason(value: unknown): OrgClientReason | null {
    if (!isRecord(value)) return null;
    const code = SUPERVISION_REASON_CODES.find((item) => item === value.code);
    const severity = value.severity;
    if (code == null || (severity !== "urgent" && severity !== "attention")) return null;
    return { code, severity };
}

function readEvent(value: unknown): OrgClientHistoryEvent | null {
    if (!isRecord(value)) return null;
    const occurredAt = readIso(value.occurred_at);
    const eventType = value.event_type;
    if (occurredAt == null || typeof eventType !== "string" || !EVENT_TYPES.has(eventType as OrgClientHistoryEventType)) {
        return null;
    }
    return {
        occurred_at: occurredAt,
        event_type: eventType as OrgClientHistoryEventType,
        left_reason: typeof value.left_reason === "string" ? value.left_reason : null,
        gym_name: typeof value.gym_name === "string" ? value.gym_name : null,
        gym_name_from: typeof value.gym_name_from === "string" ? value.gym_name_from : null,
        trainer_name: typeof value.trainer_name === "string" ? value.trainer_name : null,
        trainer_name_from: typeof value.trainer_name_from === "string" ? value.trainer_name_from : null,
    };
}

function readWeek(value: unknown): OrgClientHistoryWeek | null {
    if (!isRecord(value)) return null;
    const start = readDay(value.start);
    const end = readDay(value.end);
    const status = value.compliance_status;
    if (start == null || end == null || (status !== "insufficient" && status !== "value")) return null;
    const completed = value.compliance_completed == null ? null : readCount(value.compliance_completed);
    const due = value.compliance_due == null ? null : readCount(value.compliance_due);
    if (value.compliance_completed != null && completed === undefined) return null;
    if (value.compliance_due != null && due === undefined) return null;
    return {
        start,
        end,
        compliance_status: status,
        compliance_completed: completed ?? null,
        compliance_due: due ?? null,
    };
}

function readRating(value: unknown): OrgClientHistoryRating | null {
    if (!isRecord(value)) return null;
    const ratedOn = readDay(value.rated_on);
    const rating = readCount(value.rating);
    if (ratedOn == null || rating === undefined || typeof value.followed_up !== "boolean") return null;
    return { rating, rated_on: ratedOn, followed_up: value.followed_up };
}

function readSession(value: unknown): OrgClientHistoryUpcomingSession | null {
    if (!isRecord(value)) return null;
    const sessionOn = readDay(value.session_on);
    const kind = value.kind;
    const status = value.status;
    if (
        sessionOn == null ||
        typeof status !== "string" ||
        (kind !== "training" && kind !== "standalone")
    ) {
        return null;
    }
    return { session_on: sessionOn, status, kind };
}

export function parseOrgClientHistory(value: unknown): OrgClientHistory | null {
    if (!isRecord(value)) return null;
    const clientId = readCount(value.client_id);
    const nombre = typeof value.nombre === "string" ? value.nombre : null;
    const apellidos = typeof value.apellidos === "string" ? value.apellidos : null;
    const serviceStatus = readServiceStatus(value.service_status);
    const adherenceStatus = value.adherence_status;
    const adherenceCompleted = readCount(value.adherence_completed);
    const adherenceDue = readCount(value.adherence_due);
    if (
        clientId === undefined ||
        nombre == null ||
        apellidos == null ||
        serviceStatus == null ||
        adherenceCompleted === undefined ||
        adherenceDue === undefined ||
        (adherenceStatus !== "insufficient" &&
            adherenceStatus !== "ok" &&
            adherenceStatus !== "attention" &&
            adherenceStatus !== "urgent")
    ) {
        return null;
    }
    if (typeof value.is_active !== "boolean") return null;
    let adherenceRatio: number | null = null;
    if (value.adherence_ratio != null) {
        if (typeof value.adherence_ratio !== "number" || !Number.isFinite(value.adherence_ratio)) return null;
        adherenceRatio = value.adherence_ratio;
    }
    const events: OrgClientHistoryEvent[] = [];
    if (!Array.isArray(value.events)) return null;
    for (const item of value.events) {
        const event = readEvent(item);
        if (event == null) return null;
        events.push(event);
    }
    const complianceWeeks: OrgClientHistoryWeek[] = [];
    if (!Array.isArray(value.compliance_weeks)) return null;
    for (const item of value.compliance_weeks) {
        const week = readWeek(item);
        if (week == null) return null;
        complianceWeeks.push(week);
    }
    const ratings: OrgClientHistoryRating[] = [];
    if (!Array.isArray(value.ratings)) return null;
    for (const item of value.ratings) {
        const rating = readRating(item);
        if (rating == null) return null;
        ratings.push(rating);
    }
    const upcoming: OrgClientHistoryUpcomingSession[] = [];
    if (!Array.isArray(value.upcoming_sessions)) return null;
    for (const item of value.upcoming_sessions) {
        const session = readSession(item);
        if (session == null) return null;
        upcoming.push(session);
    }
    const readOptionalId = (key: string): number | null => {
        if (value[key] == null) return null;
        const parsed = readCount(value[key]);
        return parsed === undefined ? null : parsed;
    };
    const readOptionalDayField = (key: string): string | null => {
        if (value[key] == null) return null;
        return readDay(value[key]);
    };
    let satisfactionRating: number | null = null;
    if (value.satisfaction_rating != null) {
        const parsed = readCount(value.satisfaction_rating);
        if (parsed === undefined) return null;
        satisfactionRating = parsed;
    }
    return {
        client_id: clientId,
        nombre,
        apellidos,
        is_active: value.is_active,
        service_status: serviceStatus,
        trainer_id: readOptionalId("trainer_id"),
        trainer_nombre: typeof value.trainer_nombre === "string" ? value.trainer_nombre : null,
        trainer_apellidos: typeof value.trainer_apellidos === "string" ? value.trainer_apellidos : null,
        home_gym_id: readOptionalId("home_gym_id"),
        home_gym_name: typeof value.home_gym_name === "string" ? value.home_gym_name : null,
        last_completed_on: readOptionalDayField("last_completed_on"),
        next_session_on: readOptionalDayField("next_session_on"),
        adherence_status: adherenceStatus,
        adherence_ratio: adherenceRatio,
        adherence_completed: adherenceCompleted,
        adherence_due: adherenceDue,
        satisfaction_rating: satisfactionRating,
        satisfaction_on: readOptionalDayField("satisfaction_on"),
        inactive_14d: value.inactive_14d === true,
        reason: readReason(value.reason),
        with_company_since: readOptionalDayField("with_company_since"),
        first_session_on: readOptionalDayField("first_session_on"),
        events,
        compliance_weeks: complianceWeeks,
        ratings,
        upcoming_sessions: upcoming,
    };
}