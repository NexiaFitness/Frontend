/**
 * clientTransferApi.ts — Cambio de centro de uno o varios clientes y sus citas futuras.
 * Contexto: organizationsApi.ts no puede crecer. El cambio es de todos o de ninguno.
 * Notas de mantenimiento: las citas se leen con POST porque un centro entero no cabe en la URL.
 * @author Frontend Team
 * @since 9.1.0
 */

import { baseApi } from "./baseApi";

export interface TransferClientsArg {
    orgId: number;
    clientIds: number[];
    gymId: number;
    /** Solo para quien no conserva a su entrenador. */
    trainerId: number | null;
    requestId: string;
}

export interface TransferClientsResult {
    moved: number;
    trainer_changed: number;
}

export interface FutureAppointments {
    client_id: number;
    count: number;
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

export function parseFutureAppointments(data: unknown): FutureAppointments[] {
    if (!Array.isArray(data)) throw new Error("Respuesta de citas incompleta");
    return data.map((row: unknown) => {
        if (!isRecord(row) || typeof row.client_id !== "number" || typeof row.count !== "number") {
            throw new Error("Respuesta de citas incompleta");
        }
        return { client_id: row.client_id, count: row.count };
    });
}

export const clientTransferApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        transferClients: builder.mutation<TransferClientsResult, TransferClientsArg>({
            query: ({ orgId, clientIds, gymId, trainerId, requestId }) => ({
                url: `/organizations/${orgId}/clients/transfer`,
                method: "POST",
                body: {
                    client_ids: clientIds,
                    gym_id: gymId,
                    ...(trainerId == null ? {} : { trainer_id: trainerId }),
                },
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: parseTransferResult,
            invalidatesTags: (_result, _error, { orgId, clientIds }) => [
                ...clientIds.map((id) => ({ type: "Client" as const, id })),
                { type: "Client", id: "LIST" },
                { type: "Client", id: "LIST_WITH_METRICS" },
                { type: "Organization", id: orgId },
            ],
        }),
        getFutureAppointments: builder.query<FutureAppointments[], { orgId: number; clientIds: number[] }>({
            query: ({ orgId, clientIds }) => ({
                url: `/organizations/${orgId}/clients/future-appointments`,
                method: "POST",
                body: { client_ids: clientIds },
            }),
            transformResponse: parseFutureAppointments,
            keepUnusedDataFor: 0,
        }),
    }),
    overrideExisting: false,
});

export const { useTransferClientsMutation, useGetFutureAppointmentsQuery } = clientTransferApi;
