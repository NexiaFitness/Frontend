/**
 * useAppointmentNote.ts — Aviso de las citas de agenda que se quedan con el entrenador anterior.
 * Contexto: al cambiar de entrenador, los planes y las sesiones siguen al cliente; las citas no.
 * Notas de mantenimiento: sin citas no hay aviso. Si la lectura falla se dice, no se calla.
 * @author Frontend Team
 * @since 9.1.0
 */

import { useGetFutureAppointmentsQuery } from "@nexia/shared";
import { ORG_APPOINTMENTS_FAILED, appointmentsNote } from "@/components/organization/orgClientTransferCopy";

/** `clientIds` son solo quienes cambian de entrenador. */
export function useAppointmentNote(orgId: number | null, clientIds: number[]): string | null {
    const skip = orgId == null || clientIds.length === 0;
    const { currentData, isError } = useGetFutureAppointmentsQuery({ orgId: orgId ?? 0, clientIds }, { skip });
    if (skip) return null;
    if (isError) return ORG_APPOINTMENTS_FAILED;
    const count = (currentData ?? []).reduce((sum, row) => sum + row.count, 0);
    return count === 0 ? null : appointmentsNote(count);
}
