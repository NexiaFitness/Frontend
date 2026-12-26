/**
 * scheduledSessionPresentation.ts — Nombre, color y fecha de una cita en la agenda.
 * Contexto: la celda del calendario, la lista del mes y la próxima cita dicen lo mismo.
 * Notas de mantenimiento: la fecha es un día, no un instante: se lee en hora local.
 * @author Frontend Team
 * @since 9.2.0
 */

import {
    SESSION_STATUS,
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    type ScheduledSession,
    type SessionStatus,
} from "@nexia/shared/types/scheduling";

interface StatusLook {
    label: string;
    /** Celda del calendario. */
    cell: string;
    /** Etiqueta suelta. */
    tag: string;
}

const STATUS: Record<SessionStatus, StatusLook> = {
    [SESSION_STATUS.SCHEDULED]: {
        label: "Agendada",
        cell: "border-primary/40 bg-primary/15 text-primary",
        tag: "bg-primary/15 text-primary",
    },
    [SESSION_STATUS.CONFIRMED]: {
        label: "Confirmada",
        cell: "border-success/40 bg-success/15 text-success",
        tag: "bg-success/15 text-success",
    },
    [SESSION_STATUS.COMPLETED]: {
        label: "Completada",
        cell: "border-border bg-muted text-muted-foreground",
        tag: "bg-muted text-muted-foreground",
    },
    [SESSION_STATUS.CANCELLED]: {
        label: "Cancelada",
        cell: "border-destructive/35 bg-destructive/10 text-destructive",
        tag: "bg-destructive/15 text-destructive",
    },
};

export function scheduledSessionStatus(status: SessionStatus): StatusLook {
    return STATUS[status];
}

export function scheduledSessionClock(time: string | null | undefined): string {
    if (time == null || String(time).length < 4) return "—";
    return String(time).slice(0, 5);
}

export function scheduledSessionHour(session: ScheduledSession): string {
    return scheduledSessionClock(session.start_time);
}

/** Rango de cita en HH:mm, sin segundos. */
export function scheduledSessionTimeRange(
    start: string | null | undefined,
    end: string | null | undefined,
): string {
    return `${scheduledSessionClock(start)}–${scheduledSessionClock(end)}`;
}

export function scheduledSessionDay(
    session: Pick<ScheduledSession, "scheduled_date">,
    options: Intl.DateTimeFormatOptions,
): string {
    return new Date(`${session.scheduled_date.slice(0, 10)}T00:00:00`).toLocaleDateString("es-ES", options);
}

export function scheduledSessionAriaLabel(session: ScheduledSession): string {
    return [
        `Abrir cita: ${scheduledSessionHour(session)}`,
        appointmentClientLabel(session),
        scheduledSessionTypeLabel(session.session_type),
        scheduledSessionStatus(session.status).label,
    ].join(", ");
}
