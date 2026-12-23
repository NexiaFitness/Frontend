/**
 * appointmentClash.ts — Con qué cita se solapa la hora elegida, dicho con sus horas.
 * Contexto: Nueva y Editar cita. El servidor devuelve las citas que ocupan esa hora.
 * Notas de mantenimiento: el nombre solo sale si el servidor lo da.
 * @author Frontend Team
 * @since 9.2.0
 */

import type { ScheduledSession } from "../../types/scheduling";

type ClashingAppointment = Pick<ScheduledSession, "start_time" | "end_time" | "client_name">;

function hoursOf({ start_time, end_time, client_name }: ClashingAppointment): string {
    const hours = `de ${start_time.slice(0, 5)} a ${end_time.slice(0, 5)}`;
    return client_name ? `${hours} con ${client_name}` : hours;
}

/** `null` si la hora está libre. */
export function appointmentClashText(clashes: readonly ClashingAppointment[]): string | null {
    if (clashes.length === 0) return null;
    const inOrder = [...clashes].sort((a, b) => a.start_time.localeCompare(b.start_time));
    if (inOrder.length === 1) return `Se solapa con tu cita ${hoursOf(inOrder[0])}.`;
    const last = inOrder.length - 1;
    const listed = `${inOrder.slice(0, last).map(hoursOf).join(", ")} y ${hoursOf(inOrder[last])}`;
    return `Se solapa con ${inOrder.length} citas tuyas: ${listed}.`;
}
