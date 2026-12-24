/**
 * appointmentClash.ts — Con qué cita se solapa la hora elegida, dicho con sus horas.
 * Contexto: Nueva y Editar cita. El servidor devuelve las citas que ocupan esa hora.
 * Notas de mantenimiento: el nombre solo sale si el servidor lo da.
 * @author Frontend Team
 * @since 9.2.0
 */

import type { ScheduledSession } from "../../types/scheduling";

type ClashingAppointment = Pick<ScheduledSession, "start_time" | "end_time" | "client_name">;

const hoursOf = ({ start_time, end_time }: ClashingAppointment): string =>
    `de ${start_time.slice(0, 5)} a ${end_time.slice(0, 5)}`;

/** `null` si la hora está libre. */
export function appointmentClashText(clashes: readonly ClashingAppointment[]): string | null {
    if (clashes.length === 0) return null;
    const inOrder = [...clashes].sort((a, b) => a.start_time.localeCompare(b.start_time));
    if (inOrder.length === 1) {
        const [{ client_name }] = inOrder;
        return `Se solapa con ${client_name ? `la cita de ${client_name}` : "otra cita tuya"}, ${hoursOf(inOrder[0])}.`;
    }
    const listed = inOrder.map((clash) => (clash.client_name ? `${hoursOf(clash)} (${clash.client_name})` : hoursOf(clash)));
    return `Se solapa con ${listed.length} citas: ${listed.slice(0, -1).join(", ")} y ${listed[listed.length - 1]}.`;
}
