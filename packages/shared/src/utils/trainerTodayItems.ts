/**
 * trainerTodayItems.ts — Une sesiones de entrenamiento y citas del día.
 * Contexto: Inicio del entrenador. Las dos entidades son distintas: si coinciden
 * el mismo cliente y día, salen las dos filas.
 * Notas de mantenimiento: canceladas fuera. Sin hora, la fila va al final.
 * @author Frontend Team
 * @since 10.1.0
 */

import type { SessionOut } from "../types/sessions";
import type { ScheduledSession } from "../types/scheduling";

export type TrainerTodayTrainingItem = {
    kind: "training";
    sortKey: string;
    session: SessionOut;
};

export type TrainerTodayAppointmentItem = {
    kind: "appointment";
    sortKey: string;
    appointment: ScheduledSession;
};

export type TrainerTodayItem = TrainerTodayTrainingItem | TrainerTodayAppointmentItem;

function timeKey(value: string | null | undefined): string {
    if (!value) return "99:99";
    return value.slice(0, 5);
}

function itemId(item: TrainerTodayItem): number {
    return item.kind === "training" ? item.session.id : item.appointment.id;
}

export function mergeTrainerTodayItems(
    sessions: readonly SessionOut[],
    appointments: readonly ScheduledSession[],
): TrainerTodayItem[] {
    const training: TrainerTodayItem[] = sessions
        .filter((session) => session.status !== "cancelled")
        .map((session) => ({
            kind: "training" as const,
            sortKey: timeKey(session.session_time),
            session,
        }));
    const cites: TrainerTodayItem[] = appointments
        .filter((appointment) => appointment.status !== "cancelled" && appointment.is_active)
        .map((appointment) => ({
            kind: "appointment" as const,
            sortKey: timeKey(appointment.start_time),
            appointment,
        }));

    return [...training, ...cites].sort((left, right) => {
        const byTime = left.sortKey.localeCompare(right.sortKey);
        if (byTime !== 0) return byTime;
        if (left.kind !== right.kind) {
            return left.kind === "appointment" ? -1 : 1;
        }
        return itemId(left) - itemId(right);
    });
}
