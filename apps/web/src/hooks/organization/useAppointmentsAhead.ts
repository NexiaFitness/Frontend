/**
 * useAppointmentsAhead.ts — Citas que unos clientes tienen por delante.
 * Contexto: ficha de cliente de la empresa y los avisos al dejar a alguien sin entrenador.
 * Notas de mantenimiento: solo lista. Lo que pasa al cambiar de entrenador está en
 * useAppointmentHandover.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useGetFutureAppointmentsQuery, type FutureAppointment } from "@nexia/shared";

const NONE: FutureAppointment[] = [];

export function useAppointmentsAhead(orgId: number | null, clientIds: number[], active = true) {
    const skip = !active || orgId == null || clientIds.length === 0;
    const { currentData, isError, isFetching, refetch } = useGetFutureAppointmentsQuery(
        { orgId: orgId ?? 0, clientIds },
        { skip, refetchOnMountOrArgChange: true },
    );
    return {
        items: skip ? NONE : (currentData ?? NONE),
        reading: !skip && currentData == null && !isError,
        failed: !skip && isError && !isFetching,
        retry: () => {
            if (!skip) void refetch();
        },
    };
}
