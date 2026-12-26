/**
 * clientOverviewUpcoming.ts — Próxima sesión o cita de la ficha (Resumen).
 * Contexto: el KPI «Próxima sesión» mira el plan y la agenda; gana la que llega antes.
 * Notas de mantenimiento: una cita hecha o cancelada no cuenta. Recibe `now`. Una sesión
 * de hoy sin hora no adelanta a una cita con hora que aún no ha llegado.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { TrainingSession } from "@nexia/shared/types/training";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { minutesOfDay } from "@nexia/shared";
import {
    appointmentStartsAt,
    findUpcomingAppointment as findSharedUpcomingAppointment,
} from "@nexia/shared/utils/scheduling/upcomingAppointment";

function localDayParts(isoDate: string): [number, number, number] {
    const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
    return [year, month, day];
}

/** Con hora, ese instante. Sin hora, el final del día: no compite con una cita aún por llegar. */
function sessionStamp(session: TrainingSession): number | null {
    if (!session.session_date) return null;
    const [year, month, day] = localDayParts(session.session_date);
    const minutes = minutesOfDay(session.session_time);
    if (minutes == null) {
        return new Date(year, month - 1, day, 23, 59, 59, 999).getTime();
    }
    return new Date(
        year,
        month - 1,
        day,
        Math.floor(minutes / 60),
        minutes % 60,
        0,
        0,
    ).getTime();
}

function isSessionStillUpcoming(session: TrainingSession, now: Date): boolean {
    if (
        !session.session_date ||
        session.status === "cancelled" ||
        session.status === "completed" ||
        session.status === "skipped"
    ) {
        return false;
    }
    const stamp = sessionStamp(session);
    return stamp != null && stamp >= now.getTime();
}

export function findUpcomingSession(
    sessions: TrainingSession[],
    now: Date = new Date(),
): TrainingSession | null {
    const filtered = sessions.filter((session) => isSessionStillUpcoming(session, now));
    if (!filtered.length) return null;
    return [...filtered].sort(
        (a, b) => (sessionStamp(a) ?? 0) - (sessionStamp(b) ?? 0),
    )[0];
}

export function findUpcomingAppointment(
    appointments: ScheduledSession[],
    now: Date = new Date(),
): ScheduledSession | null {
    return findSharedUpcomingAppointment(appointments, now);
}

export type NextClientEvent =
    | { kind: "session"; session: TrainingSession }
    | { kind: "appointment"; appointment: ScheduledSession };

export function findNextClientEvent(
    sessions: TrainingSession[],
    appointments: ScheduledSession[],
    now: Date = new Date(),
): NextClientEvent | null {
    const session = findUpcomingSession(sessions, now);
    const appointment = findUpcomingAppointment(appointments, now);
    if (!session && !appointment) return null;
    if (!session && appointment) return { kind: "appointment", appointment };
    if (session && !appointment) return { kind: "session", session };
    if (!session || !appointment) return null;

    const sessionTime = sessionStamp(session) ?? Number.POSITIVE_INFINITY;
    return appointmentStartsAt(appointment).getTime() < sessionTime
        ? { kind: "appointment", appointment }
        : { kind: "session", session };
}

export function formatNextClientEventValue(event: NextClientEvent | null): string {
    if (!event) return "No programada";
    if (event.kind === "session") {
        if (!event.session.session_date) return "No programada";
        const [year, month, day] = localDayParts(event.session.session_date);
        const dateLabel = new Date(year, month - 1, day).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
        });
        const clock = event.session.session_time?.slice(0, 5);
        return clock ? `${dateLabel} · ${clock}` : dateLabel;
    }
    const [year, month, day] = localDayParts(event.appointment.scheduled_date);
    const dateLabel = new Date(year, month - 1, day).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
    });
    return `${dateLabel} · ${event.appointment.start_time.slice(0, 5)}`;
}
