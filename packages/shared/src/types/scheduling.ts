/**
 * scheduling.ts — Tipos para sistema de agendamiento de sesiones
 *
 * Contexto:
 * - Alineado 100% con backend schemas
 * - ScheduledSession, ConflictCheck, AvailableSlots
 * - Usado por página ScheduleSession
 *
 * Endpoints:
 * - POST /api/v1/scheduling/sessions
 * - GET /api/v1/scheduling/sessions
 * - POST /api/v1/scheduling/check-conflict
 * - POST /api/v1/scheduling/available-slots
 *
 * @author Frontend Team
 * @since v5.1.0
 */

// ========================================
// ENUMS
// ========================================

export const SCHEDULED_SESSION_TYPE = {
    TRAINING: "training",
    CONSULTATION: "consultation",
    ASSESSMENT: "assessment",
} as const;

export type ScheduledSessionType = (typeof SCHEDULED_SESSION_TYPE)[keyof typeof SCHEDULED_SESSION_TYPE];

const SCHEDULED_SESSION_TYPE_LABELS: Record<string, string> = {
    [SCHEDULED_SESSION_TYPE.TRAINING]: "Entrenamiento",
    [SCHEDULED_SESSION_TYPE.CONSULTATION]: "Consulta",
    [SCHEDULED_SESSION_TYPE.ASSESSMENT]: "Evaluación",
};

/** Un tipo que no se conoce es una cita: el código interno no se enseña. */
export function scheduledSessionTypeLabel(type: string): string {
    return SCHEDULED_SESSION_TYPE_LABELS[type] ?? "Cita";
}

export const SESSION_STATUS = {
    SCHEDULED: "scheduled",
    CONFIRMED: "confirmed",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const;

export type SessionStatus = (typeof SESSION_STATUS)[keyof typeof SESSION_STATUS];

export const SESSION_LOCATION = {
    GYM: "gym",
    ONLINE: "online",
    CLIENT_HOME: "client_home",
    OTHER: "other",
} as const;

export type SessionLocation = (typeof SESSION_LOCATION)[keyof typeof SESSION_LOCATION];

const SESSION_LOCATION_LABELS: Record<string, string> = {
    [SESSION_LOCATION.GYM]: "Gimnasio",
    [SESSION_LOCATION.ONLINE]: "Online",
    [SESSION_LOCATION.CLIENT_HOME]: "Casa del cliente",
    [SESSION_LOCATION.OTHER]: "Otro lugar",
};

/** La agenda guarda un código; el calendario, lo que se escribió a mano, que se enseña igual. */
export function sessionLocationLabel(location: string): string {
    return SESSION_LOCATION_LABELS[location] ?? location;
}

// ========================================
// ENTITY TYPES
// ========================================

export interface ScheduledSession {
    id: number;
    trainer_id: number;
    client_id: number;
    /** Sin nombre cuando quien lee ya no puede ver a ese cliente. */
    client_name: string | null;
    scheduled_date: string; // ISO date
    start_time: string; // HH:mm format
    end_time: string; // HH:mm format
    duration_minutes: number;
    session_type: ScheduledSessionType;
    status: SessionStatus;
    notes: string | null;
    location: string | null;
    meeting_link: string | null;
    reminder_sent: boolean;
    created_at: string; // ISO datetime
    updated_at: string; // ISO datetime
    is_active: boolean;
}

/** Con quién es la cita. El servidor no da el nombre de quien ya no se puede ver. */
export function appointmentClientLabel(session: Pick<ScheduledSession, "client_name">): string {
    return session.client_name ?? "Cliente anterior";
}

/** Las citas de un mes (`YYYY-MM`), por día y hora. */
export function appointmentsOfMonth(sessions: readonly ScheduledSession[], month: string): ScheduledSession[] {
    const moment = (session: ScheduledSession) => `${session.scheduled_date.slice(0, 10)} ${session.start_time}`;
    return sessions
        .filter((session) => session.scheduled_date.startsWith(month))
        .sort((a, b) => moment(a).localeCompare(moment(b)));
}

/** Una cita cancelada ya no ocupa hora: no cuenta como cita viva. */
export function isLiveAppointment(session: Pick<ScheduledSession, "status">): boolean {
    return session.status !== SESSION_STATUS.CANCELLED;
}

/** Citas de un día (`YYYY-MM-DD`), por hora. Incluye las canceladas para no perder el rastro. */
export function appointmentsOnDay(sessions: readonly ScheduledSession[], day: string): ScheduledSession[] {
    const key = day.slice(0, 10);
    return sessions
        .filter((session) => session.scheduled_date.slice(0, 10) === key)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));
}

export function liveAppointmentCount(sessions: readonly ScheduledSession[]): number {
    return sessions.filter(isLiveAppointment).length;
}

// ========================================
// REQUEST/RESPONSE TYPES
// ========================================

export interface ScheduledSessionCreate {
    trainer_id: number;
    client_id: number;
    scheduled_date: string; // ISO date
    start_time: string; // HH:mm format
    end_time: string; // HH:mm format
    duration_minutes: number;
    session_type: ScheduledSessionType;
    notes?: string | null;
    location?: string | null;
    meeting_link?: string | null;
}

export interface ScheduledSessionUpdate {
    scheduled_date?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    duration_minutes?: number | null;
    session_type?: ScheduledSessionType | null;
    status?: SessionStatus;
    notes?: string | null;
    location?: string | null;
    meeting_link?: string | null;
}

export interface ConflictCheckRequest {
    trainer_id: number;
    scheduled_date: string; // ISO date
    start_time: string; // HH:mm format
    end_time: string; // HH:mm format
    exclude_session_id?: number | null;
}

export interface ConflictCheckResponse {
    has_conflict: boolean;
    conflicts: ScheduledSession[];
    available: boolean;
}

export interface AvailableSlotsRequest {
    trainer_id: number;
    date: string; // ISO date
    /** De 1 a 1439. Sin ella, 60. */
    duration_minutes?: number;
    /** La cita que se edita: no ocupa su propia hora. */
    exclude_session_id?: number | null;
}

export interface AvailableSlot {
    start_time: string; // HH:mm format
    end_time: string; // HH:mm format
    duration_minutes: number;
}

export interface AvailableSlotsResponse {
    date: string; // ISO date
    available_slots: AvailableSlot[];
}

// ========================================
// UI TYPES
// ========================================

/** Lo que se escribe en Nueva y Editar cita. El fin sale del inicio y la duración. */
export interface AppointmentDraft {
    date: string; // YYYY-MM-DD
    /** `HH:mm`; vacío hasta que se elige. */
    startTime: string;
    /** 0 mientras no se ha escrito. */
    minutes: number;
    sessionType: ScheduledSessionType;
    location: string | null;
    meetingLink: string | null;
    notes: string | null;
}

/** Errores de validación por campo (nombre de campo → mensaje). */
export type FormFieldErrors = Record<string, string>;

export interface ScheduleSessionFormData {
    trainerId: number;
    clientId: number;
    scheduledDate: string; // ISO date
    startTime: string; // HH:mm format
    endTime: string; // HH:mm format
    durationMinutes: number;
    sessionType: ScheduledSessionType;
    notes?: string | null;
    location?: string | null;
    meetingLink?: string | null;
}

export interface ScheduledSessionsFilters {
    trainer_id?: number | null;
    client_id?: number | null;
    start_date?: string | null;
    end_date?: string | null;
    skip?: number;
    limit?: number;
}

// ========================================
// TRAINER AVAILABILITY (Backend: scheduling/availability)
// ========================================/** POST /scheduling/availability — Backend: TrainerAvailabilityCreate */
export interface TrainerAvailabilityCreate {
    trainer_id: number;
    day_of_week: number; // 0=Monday, ..., 6=Sunday
    start_time: string; // HH:mm
    end_time: string; // HH:mm
    is_recurring: boolean;
    specific_date?: string | null; // ISO date when not recurring
}/** PUT /scheduling/availability/{id} — Backend: TrainerAvailabilityUpdate */
export interface TrainerAvailabilityUpdate {
    day_of_week?: number | null;
    start_time?: string | null;
    end_time?: string | null;
    is_recurring?: boolean | null;
    specific_date?: string | null;
    is_active?: boolean | null;
}/** Response: TrainerAvailabilityOut */
export interface TrainerAvailabilityOut {
    id: number;
    trainer_id: number;
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_recurring: boolean;
    specific_date: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}/** Query params for GET /scheduling/availability */
export interface TrainerAvailabilityFilters {
    trainer_id: number;
    skip?: number;
    limit?: number;
}