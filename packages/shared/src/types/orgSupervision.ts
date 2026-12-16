/**
 * orgSupervision.ts — Lecturas de supervisión de la empresa.
 * Contexto: F1-CF2-BE. Home, cola, roster y entrenadores. El dashboard de
 * cinco conteos sigue en orgPortal y no se mezcla con estas cifras.
 * Notas de mantenimiento: un código o un estado que el parser no conoce
 * invalida la respuesta. La pantalla no inventa un motivo. El hecho del
 * motivo (fracción o nota abierta) es opcional: si la clave no viene, es
 * null. Un par de cumplimiento a medias, o una nota que no es 1 o 2, rechaza
 * la fila. En el roster, una fila rechazada no vacía la lista: se cuenta en
 * `unreadable` y la pantalla lo dice. Si no se lee ninguna, la respuesta cae.
 * Shared 6.3.2. Por encima de 400 líneas: los cuatro parsers comparten
 * los lectores. Partirlos copiaría las guardas.
 * @author Frontend
 * @since 2026-12-03
 */

import { readServiceStatus, type ServiceStatus } from "./clientRelationship";

export const SUPERVISION_REASON_CODES = [
    "NO_PRIMARY",
    "NO_UPCOMING_SESSIONS",
    "LOW_ADHERENCE",
    "FEEDBACK_UNREVIEWED",
    "LOW_RATING",
] as const;

export type SupervisionReasonCode = (typeof SUPERVISION_REASON_CODES)[number];

export type SupervisionSeverity = "urgent" | "attention";

export type SupervisionComplianceStatus = "insufficient" | "value";

export type SupervisionAdherenceStatus = "insufficient" | "ok" | "attention" | "urgent";

export interface SupervisionQueueItem {
    client_id: number;
    nombre: string;
    apellidos: string;
    code: SupervisionReasonCode;
    severity: SupervisionSeverity;
    since: string | null;
    trainer_id: number | null;
    trainer_nombre: string | null;
    trainer_apellidos: string | null;
    home_gym_id: number | null;
    home_gym_name: string | null;
    /** Sesiones completadas de 28 días. Solo cuando el motivo es el cumplimiento. */
    adherence_completed: number | null;
    /** Sesiones ya vencidas de esa ventana. Va siempre junto a completed. */
    adherence_due: number | null;
    /** Nota 1 o 2 que mantiene abierta la alerta. No es la última valoración. */
    open_rating: number | null;
}

export interface SupervisionHome {
    attention_count: number;
    without_trainer_count: number;
    /** Server D8 — active clients without completed session in 14d (today). */
    inactive_14d_count: number;
    active_clients: number;
    /** In service but paused; not included in active_clients (spec 19 D3). */
    paused_clients: number;
    /** Present when the request used gym_id: active clients across the caller's visible centers. */
    scope_active_clients?: number | null;
    compliance_status: SupervisionComplianceStatus;
    compliance_ratio: number | null;
    compliance_completed: number;
    compliance_due: number;
    satisfaction_average: number | null;
    satisfaction_count: number;
    /** Point change versus the previous 28 days, or no_previous_period. Empty when the figure is hidden. */
    satisfaction_trend?: string;
    /** Percentage-point change of compliance. Empty until two closed windows exist. */
    compliance_trend?: string;
    /** Signed headcount over 28 closed days. Empty while any of those days is missing. */
    client_net?: string;
    queue: SupervisionQueueItem[];
    queue_total: number;
    /** People Equipo would list in this scope, including an empty book. */
    scope_staff_count?: number;
}

export interface SupervisionRosterRow {
    client_id: number;
    nombre: string;
    apellidos: string;
    is_active: boolean;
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
    /** Absent on older payloads. Missing means still in service. */
    service_status?: ServiceStatus;
    /** Server-side D8. Absent on older payloads means not inactive. */
    inactive_14d?: boolean;
}

export interface SupervisionTrainer {
    /** Null when this post is not in the coaching directory, even if a profile exists. */
    trainer_id: number | null;
    /** Cuenta del puesto. Sin ella no se puede guardar el acceso. */
    user_id: number | null;
    nombre: string;
    apellidos: string;
    role: "org_owner" | "org_manager" | "trainer";
    access_all_gyms: boolean;
    gym_ids: number[];
    active_clients: number;
    upcoming_sessions_7d: number;
    clients_without_next_session: number;
    last_trainer_response_at: string | null;
}

export interface SupervisionCenterManager {
    user_id: number | null;
    nombre: string;
    apellidos: string;
    role: string;
}

export interface SupervisionCenterMetrics {
    active_clients: number;
    attention_count: number;
    without_trainer_count: number;
    /** Server D8 — active clients without completed session in 14d (today). */
    inactive_14d_count: number;
    compliance_status: SupervisionComplianceStatus;
    compliance_ratio: number | null;
    compliance_completed: number;
    compliance_due: number;
    satisfaction_average: number | null;
    satisfaction_count: number;
    satisfaction_trend?: string;
}

export interface SupervisionCenterRow extends SupervisionCenterMetrics {
    gym_id: number | null;
    gym_name: string | null;
    managers: SupervisionCenterManager[];
}

export interface SupervisionCenters {
    rows: SupervisionCenterRow[];
    totals: SupervisionCenterMetrics;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readId(value: unknown): number | null {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) return null;
    return value;
}

function readCount(value: unknown): number | null {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return null;
    return value;
}

function readText(value: unknown): string | null {
    if (typeof value !== "string") return null;
    return value;
}

function readIdList(value: unknown): number[] | null {
    if (!Array.isArray(value)) return null;
    const ids: number[] = [];
    for (const item of value) {
        const id = readId(item);
        if (id == null) return null;
        ids.push(id);
    }
    return ids;
}

function readNullableId(value: unknown): number | null | undefined {
    if (value == null) return null;
    return readId(value) ?? undefined;
}

function readNullableText(value: unknown): string | null | undefined {
    if (value == null) return null;
    return readText(value) ?? undefined;
}

function readOptionalTrend(value: unknown): string | undefined {
    if (value == null) return "";
    return readText(value) ?? undefined;
}

function readNullableNumber(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    return value;
}

function readNullableInt(value: unknown): number | null | undefined {
    if (value == null) return null;
    if (typeof value !== "number" || !Number.isInteger(value)) return undefined;
    return value;
}

function readOptionalCount(record: Record<string, unknown>, key: string): number | null | undefined {
    if (!Object.prototype.hasOwnProperty.call(record, key) || record[key] == null) return null;
    return readCount(record[key]) ?? undefined;
}

/** 1 o 2. Ausente o null es null. Cualquier otro valor rechaza la fila. */
function readOptionalOpenRating(record: Record<string, unknown>, key: string): number | null | undefined {
    if (!Object.prototype.hasOwnProperty.call(record, key) || record[key] == null) return null;
    const value = readCount(record[key]);
    if (value !== 1 && value !== 2) return undefined;
    return value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
    if (typeof value !== "string") return null;
    return allowed.includes(value as T) ? (value as T) : null;
}

function parseList<T>(data: unknown, parseItem: (item: unknown) => T | null): T[] | null {
    if (!Array.isArray(data)) return null;
    const rows: T[] = [];
    for (const item of data) {
        const row = parseItem(item);
        if (row == null) return null;
        rows.push(row);
    }
    return rows;
}

export function parseSupervisionQueueItem(item: unknown): SupervisionQueueItem | null {
    if (!isRecord(item)) return null;
    const clientId = readId(item.client_id);
    const nombre = readText(item.nombre);
    const apellidos = readText(item.apellidos);
    const code = oneOf(item.code, SUPERVISION_REASON_CODES);
    const severity = oneOf(item.severity, ["urgent", "attention"] as const);
    const since = readNullableText(item.since);
    const trainerId = readNullableId(item.trainer_id);
    const trainerNombre = readNullableText(item.trainer_nombre);
    const trainerApellidos = readNullableText(item.trainer_apellidos);
    const homeGymId = readNullableId(item.home_gym_id);
    const homeGymName = readNullableText(item.home_gym_name);
    const adherenceCompleted = readOptionalCount(item, "adherence_completed");
    const adherenceDue = readOptionalCount(item, "adherence_due");
    const openRating = readOptionalOpenRating(item, "open_rating");
    if (
        clientId == null ||
        nombre == null ||
        apellidos == null ||
        code == null ||
        severity == null ||
        since === undefined ||
        trainerId === undefined ||
        trainerNombre === undefined ||
        trainerApellidos === undefined ||
        homeGymId === undefined ||
        homeGymName === undefined ||
        adherenceCompleted === undefined ||
        adherenceDue === undefined ||
        openRating === undefined ||
        (adherenceCompleted == null) !== (adherenceDue == null)
    ) {
        return null;
    }
    return {
        client_id: clientId,
        nombre,
        apellidos,
        code,
        severity,
        since,
        trainer_id: trainerId,
        trainer_nombre: trainerNombre,
        trainer_apellidos: trainerApellidos,
        home_gym_id: homeGymId,
        home_gym_name: homeGymName,
        adherence_completed: adherenceCompleted,
        adherence_due: adherenceDue,
        open_rating: openRating,
    };
}

export function parseSupervisionHome(data: unknown): SupervisionHome | null {
    if (!isRecord(data)) return null;
    const attention = readCount(data.attention_count);
    const withoutTrainer = readCount(data.without_trainer_count);
    const inactiveRaw = data.inactive_14d_count;
    const inactive14d = inactiveRaw === undefined ? 0 : readCount(inactiveRaw);
    const active = readCount(data.active_clients);
    const pausedRaw = data.paused_clients;
    const paused =
        pausedRaw === undefined ? 0 : readCount(pausedRaw);
    const status = oneOf(data.compliance_status, ["insufficient", "value"] as const);
    const ratio = readNullableNumber(data.compliance_ratio);
    const completed = readCount(data.compliance_completed);
    const due = readCount(data.compliance_due);
    const average = readNullableNumber(data.satisfaction_average);
    const satisfactionCount = readCount(data.satisfaction_count);
    const satisfactionTrend = readOptionalTrend(data.satisfaction_trend);
    const complianceTrend = readOptionalTrend(data.compliance_trend);
    const clientNet = readOptionalTrend(data.client_net);
    const queue = parseList(data.queue, parseSupervisionQueueItem);
    const queueTotal = readCount(data.queue_total);
    const scopeActiveRaw = data.scope_active_clients;
    const scopeActive =
        scopeActiveRaw === undefined
            ? undefined
            : readNullableInt(scopeActiveRaw);
    const scopeStaffRaw = data.scope_staff_count;
    const scopeStaff = scopeStaffRaw === undefined ? undefined : readCount(scopeStaffRaw);
    if (
        attention == null ||
        withoutTrainer == null ||
        inactive14d == null ||
        active == null ||
        paused == null ||
        status == null ||
        ratio === undefined ||
        completed == null ||
        due == null ||
        average === undefined ||
        satisfactionCount == null ||
        satisfactionTrend === undefined ||
        complianceTrend === undefined ||
        clientNet === undefined ||
        queue == null ||
        queueTotal == null ||
        // Ausente es válido. Presente y mal formado no: si no, Inicio entero desaparece.
        (scopeActiveRaw !== undefined && scopeActive === undefined) ||
        (scopeStaffRaw !== undefined && scopeStaff == null)
    ) {
        return null;
    }
    return {
        attention_count: attention,
        without_trainer_count: withoutTrainer,
        inactive_14d_count: inactive14d,
        active_clients: active,
        paused_clients: paused,
        ...(scopeActive !== undefined ? { scope_active_clients: scopeActive } : {}),
        ...(scopeStaff != null ? { scope_staff_count: scopeStaff } : {}),
        compliance_status: status,
        compliance_ratio: ratio,
        compliance_completed: completed,
        compliance_due: due,
        satisfaction_average: average,
        satisfaction_count: satisfactionCount,
        satisfaction_trend: satisfactionTrend,
        compliance_trend: complianceTrend,
        client_net: clientNet,
        queue,
        queue_total: queueTotal,
    };
}

export function parseSupervisionQueue(data: unknown): SupervisionQueueItem[] | null {
    return parseList(data, parseSupervisionQueueItem);
}

export interface SupervisionRoster {
    rows: SupervisionRosterRow[];
    /** Rows the reader set aside. The screen states the count; they are not dropped silently. */
    unreadable: number;
}

export function parseSupervisionRoster(data: unknown): SupervisionRoster | null {
    if (!Array.isArray(data)) return null;
    const rows: SupervisionRosterRow[] = [];
    for (const item of data) {
        const row = parseSupervisionRosterRow(item);
        if (row != null) rows.push(row);
    }
    const unreadable = data.length - rows.length;
    if (data.length > 0 && rows.length === 0) return null;
    return { rows, unreadable };
}

export function parseSupervisionRosterRow(item: unknown): SupervisionRosterRow | null {
    if (!isRecord(item)) return null;
    const clientId = readId(item.client_id);
    const nombre = readText(item.nombre);
    const apellidos = readText(item.apellidos);
    const trainerId = readNullableId(item.trainer_id);
    const trainerNombre = readNullableText(item.trainer_nombre);
    const trainerApellidos = readNullableText(item.trainer_apellidos);
    const homeGymId = readNullableId(item.home_gym_id);
    const homeGymName = readNullableText(item.home_gym_name);
    const lastCompleted = readNullableText(item.last_completed_on);
    const nextSession = readNullableText(item.next_session_on);
    const adherence = oneOf(item.adherence_status, ["insufficient", "ok", "attention", "urgent"] as const);
    const ratio = readNullableNumber(item.adherence_ratio);
    const completed = readCount(item.adherence_completed);
    const due = readCount(item.adherence_due);
    const rating = readNullableInt(item.satisfaction_rating);
    const satisfactionOn = readNullableText(item.satisfaction_on);
    const serviceStatus = readRosterServiceStatus(item.service_status);
    const inactive14d = typeof item.inactive_14d === "boolean" ? item.inactive_14d : false;
    if (
        clientId == null ||
        nombre == null ||
        apellidos == null ||
        typeof item.is_active !== "boolean" ||
        trainerId === undefined ||
        trainerNombre === undefined ||
        trainerApellidos === undefined ||
        homeGymId === undefined ||
        homeGymName === undefined ||
        lastCompleted === undefined ||
        nextSession === undefined ||
        adherence == null ||
        ratio === undefined ||
        completed == null ||
        due == null ||
        rating === undefined ||
        satisfactionOn === undefined ||
        serviceStatus == null
    ) {
        return null;
    }
    return {
        client_id: clientId,
        nombre,
        apellidos,
        is_active: item.is_active,
        trainer_id: trainerId,
        trainer_nombre: trainerNombre,
        trainer_apellidos: trainerApellidos,
        home_gym_id: homeGymId,
        home_gym_name: homeGymName,
        last_completed_on: lastCompleted,
        next_session_on: nextSession,
        adherence_status: adherence,
        adherence_ratio: ratio,
        adherence_completed: completed,
        adherence_due: due,
        satisfaction_rating: rating,
        satisfaction_on: satisfactionOn,
        service_status: serviceStatus,
        inactive_14d: inactive14d,
    };
}

function readRosterServiceStatus(value: unknown): ServiceStatus | null {
    if (value === undefined) return "active";
    return readServiceStatus(value);
}

export function parseSupervisionTrainers(data: unknown): SupervisionTrainer[] | null {
    return parseList(data, (item) => {
        if (!isRecord(item)) return null;
        const trainerId =
            item.trainer_id == null ? null : readId(item.trainer_id);
        const userId = readNullableId(item.user_id);
        const nombre = readText(item.nombre);
        const apellidos = readText(item.apellidos);
        const role = oneOf(item.role, ["org_owner", "org_manager", "trainer"] as const);
        const gymIds = readIdList(item.gym_ids);
        const clients = readCount(item.active_clients);
        const upcoming = readCount(item.upcoming_sessions_7d);
        const withoutNext = readCount(item.clients_without_next_session);
        const lastResponse = readNullableText(item.last_trainer_response_at);
        if (
            (item.trainer_id != null && trainerId == null) ||
            (trainerId == null && userId == null) ||
            userId === undefined ||
            nombre == null ||
            apellidos == null ||
            role == null ||
            typeof item.access_all_gyms !== "boolean" ||
            gymIds == null ||
            clients == null ||
            upcoming == null ||
            withoutNext == null ||
            lastResponse === undefined
        ) {
            return null;
        }
        return {
            trainer_id: trainerId,
            user_id: userId,
            access_all_gyms: item.access_all_gyms,
            gym_ids: gymIds,
            nombre,
            apellidos,
            role,
            active_clients: clients,
            upcoming_sessions_7d: upcoming,
            clients_without_next_session: withoutNext,
            last_trainer_response_at: lastResponse,
        };
    });
}

function parseSupervisionCenterMetrics(data: unknown): SupervisionCenterMetrics | null {
    if (!isRecord(data)) return null;
    const active = readCount(data.active_clients);
    const attention = readCount(data.attention_count);
    const withoutTrainer = readCount(data.without_trainer_count);
    const inactive14d = readCount(data.inactive_14d_count);
    const compliance = oneOf(data.compliance_status, ["insufficient", "value"] as const);
    const ratio = readNullableNumber(data.compliance_ratio);
    const completed = readCount(data.compliance_completed);
    const due = readCount(data.compliance_due);
    const average = readNullableNumber(data.satisfaction_average);
    const satisfactionCount = readCount(data.satisfaction_count);
    const satisfactionTrend = readOptionalTrend(data.satisfaction_trend);
    if (
        active == null ||
        attention == null ||
        withoutTrainer == null ||
        inactive14d == null ||
        compliance == null ||
        ratio === undefined ||
        completed == null ||
        due == null ||
        average === undefined ||
        satisfactionCount == null ||
        satisfactionTrend === undefined
    ) {
        return null;
    }
    return {
        active_clients: active,
        attention_count: attention,
        without_trainer_count: withoutTrainer,
        inactive_14d_count: inactive14d,
        compliance_status: compliance,
        compliance_ratio: ratio,
        compliance_completed: completed,
        compliance_due: due,
        satisfaction_average: average,
        satisfaction_count: satisfactionCount,
        satisfaction_trend: satisfactionTrend,
    };
}

function parseSupervisionCenterManager(item: unknown): SupervisionCenterManager | null {
    if (!isRecord(item)) return null;
    const userId = readNullableId(item.user_id);
    const nombre = readText(item.nombre);
    const apellidos = readText(item.apellidos);
    const role = readText(item.role);
    if (userId === undefined || nombre == null || apellidos == null || role == null) return null;
    return { user_id: userId, nombre, apellidos, role };
}

export function parseSupervisionCenters(data: unknown): SupervisionCenters | null {
    if (!isRecord(data)) return null;
    const totals = parseSupervisionCenterMetrics(data.totals);
    const rows = parseList(data.rows, (item) => {
        const metrics = parseSupervisionCenterMetrics(item);
        if (!isRecord(item) || metrics == null) return null;
        const gymId = readNullableId(item.gym_id);
        const gymName = readNullableText(item.gym_name);
        const managers = parseList(item.managers, parseSupervisionCenterManager);
        if (gymId === undefined || gymName === undefined || managers == null) return null;
        return {
            ...metrics,
            gym_id: gymId,
            gym_name: gymName,
            managers,
        };
    });
    if (totals == null || rows == null) return null;
    return { rows, totals };
}
