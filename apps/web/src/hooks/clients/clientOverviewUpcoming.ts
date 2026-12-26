/**
 * clientOverviewUpcoming.ts — Próxima sesión o cita de la ficha (Resumen).
 * Contexto: el KPI «Próxima sesión» mira el plan y la agenda; gana la que llega antes.
 * Notas de mantenimiento: una cita hecha o cancelada no cuenta. La sesión usa el día local.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { TrainingSession } from "@nexia/shared/types/training";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { appointmentHoldsHour } from "@nexia/shared/utils/scheduling/appointmentStatus";

function startOfToday(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

function sessionStamp(sessionDate: string): number {
    return new Date(`${sessionDate.slice(0, 10)}T00:00:00`).getTime();
}

function appointmentStamp(appointment: ScheduledSession): number {
    const clock = appointment.start_time.slice(0, 8);
    return new Date(`${appointment.scheduled_date.slice(0, 10)}T${clock}`).getTime();
}

export function findUpcomingSession(
    sessions: TrainingSession[],
): TrainingSession | null {
    const today = startOfToday();
    const filtered = sessions.filter(
        (s) =>
            s.session_date &&
            new Date(s.session_date) >= today &&
            s.status !== "cancelled" &&
            s.status !== "completed" &&
            s.status !== "skipped",
    );
    if (!filtered.length) return null;
    return [...filtered].sort(
        (a, b) =>
            new Date(a.session_date!).getTime() - new Date(b.session_date!).getTime(),
    )[0];
}

export function findUpcomingAppointment(
    appointments: ScheduledSession[],
): ScheduledSession | null {
    const today = startOfToday();
    const filtered = appointments.filter((appointment) => {
        if (!appointmentHoldsHour(appointment.status)) return false;
        const day = new Date(`${appointment.scheduled_date.slice(0, 10)}T00:00:00`);
        return day.getTime() >= today.getTime();
    });
    if (!filtered.length) return null;
    return [...filtered].sort((a, b) => appointmentStamp(a) - appointmentStamp(b))[0];
}

export type NextClientEvent =
    | { kind: "session"; session: TrainingSession }
    | { kind: "appointment"; appointment: ScheduledSession };

export function findNextClientEvent(
    sessions: TrainingSession[],
    appointments: ScheduledSession[],
): NextClientEvent | null {
    const session = findUpcomingSession(sessions);
    const appointment = findUpcomingAppointment(appointments);
    if (!session && !appointment) return null;
    if (!session && appointment) return { kind: "appointment", appointment };
    if (session && !appointment) return { kind: "session", session };
    if (!session || !appointment) return null;

    const sessionTime = session.session_date
        ? sessionStamp(session.session_date)
        : Number.POSITIVE_INFINITY;
    return appointmentStamp(appointment) < sessionTime
        ? { kind: "appointment", appointment }
        : { kind: "session", session };
}

export function formatNextClientEventValue(event: NextClientEvent | null): string {
    if (!event) return "No programada";
    if (event.kind === "session") {
        return event.session.session_date
            ? new Date(event.session.session_date).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "short",
              })
            : "No programada";
    }
    const day = new Date(
        `${event.appointment.scheduled_date.slice(0, 10)}T00:00:00`,
    ).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
    });
    return `${day} · ${event.appointment.start_time.slice(0, 5)}`;
}
