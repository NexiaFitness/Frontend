/**
 * clientTransferApi.ts — Cambio de centro de uno o varios clientes.
 * Contexto: organizationsApi.ts no puede crecer. El cambio es de todos o de ninguno.
 * Notas de mantenimiento: las citas de quien cambia de entrenador viajan en el mismo envío.
 * @author Frontend Team
 * @since 9.1.0
 */

import { baseApi } from "./baseApi";
import { AGENDA_TAGS } from "./clientTrainerApi";
import { appointmentsBody, type AppointmentDecision } from "../organization/appointmentHandover";

export interface TransferClientsArg {
    orgId: number;
    clientIds: number[];
    gymId: number;
    /** Solo para quien no conserva a su entrenador. */
    trainerId: number | null;
    requestId: string;
    /** Qué se hace con las citas que coinciden con otras. */
    appointments?: AppointmentDecision[];
}

export interface TransferClientsResult {
    moved: number;
    trainer_changed: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function parseTransferResult(data: unknown): TransferClientsResult {
    if (!isRecord(data) || typeof data.moved !== "number" || typeof data.trainer_changed !== "number") {
        throw new Error("Respuesta de cambio de centro incompleta");
    }
    return { moved: data.moved, trainer_changed: data.trainer_changed };
}

export const clientTransferApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        transferClients: builder.mutation<TransferClientsResult, TransferClientsArg>({
            query: ({ orgId, clientIds, gymId, trainerId, requestId, appointments }) => ({
                url: `/organizations/${orgId}/clients/transfer`,
                method: "POST",
                body: {
                    client_ids: clientIds,
                    gym_id: gymId,
                    ...(trainerId == null ? {} : { trainer_id: trainerId }),
                    ...appointmentsBody(appointments),
                },
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: parseTransferResult,
            invalidatesTags: (_result, _error, { orgId, clientIds }) => [
                ...clientIds.map((id) => ({ type: "Client" as const, id })),
                { type: "Client", id: "LIST" },
                { type: "Client", id: "LIST_WITH_METRICS" },
                { type: "Organization", id: orgId },
                ...AGENDA_TAGS,
            ],
        }),
    }),
    overrideExisting: false,
});

export const { useTransferClientsMutation } = clientTransferApi;
