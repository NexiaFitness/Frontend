/**
 * upcomingAppointment.ts — La próxima cita por hacer, respecto a un momento dado.
 * Contexto: la agenda y la ficha preguntan lo mismo. Recibe `now` para no congelar la hora
 * al montar la pantalla. Una cita hecha o cancelada no ocupa su hora.
 * Notas de mantenimiento: la fecha y la hora se leen en local, no en UTC.
 * @author Frontend Team
 * @since 10.2.4
 */

import type { ScheduledSession } from "../../types/scheduling";
import { appointmentHoldsHour } from "./appointmentStatus";

export function appointmentStartsAt(
    appointment: Pick<ScheduledSession, "scheduled_date" | "start_time">,
): Date {
    const day = appointment.scheduled_date.slice(0, 10);
    const clock = appointment.start_time.slice(0, 8);
    const [year, month, date] = day.split("-").map(Number);
    const [hours, minutes, seconds] = clock.split(":").map(Number);
    return new Date(year, month - 1, date, hours, minutes, seconds || 0, 0);
}

/** Citas por hacer cuya hora de inicio aún no ha pasado, la más cercana primero. */
export function findUpcomingAppointment(
    appointments: readonly ScheduledSession[],
    now: Date,
): ScheduledSession | null {
    const upcoming = appointments.filter(
        (appointment) =>
            appointmentHoldsHour(appointment.status) &&
            appointmentStartsAt(appointment).getTime() >= now.getTime(),
    );
    if (!upcoming.length) return null;
    return [...upcoming].sort(
        (a, b) => appointmentStartsAt(a).getTime() - appointmentStartsAt(b).getTime(),
    )[0];
}
