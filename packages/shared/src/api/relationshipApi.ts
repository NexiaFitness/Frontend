/**
 * relationshipApi.ts — Baja, deshacer, vuelta a alta, pausa y reanudación.
 * organizationsApi.ts no puede crecer. Estas rutas viven aquí.
 * Cada cambio lleva su X-Request-ID: repetirlo no escribe dos veces.
 */

import { baseApi } from "./baseApi";
import { AGENDA_TAGS } from "./clientTrainerApi";
import { appointmentsBody, type AppointmentDecision } from "../organization/appointmentHandover";
import type { LeaveReason } from "../types/clientRelationship";
import {
    parseClientService,
    parseLeftClients,
    parseServiceChange,
    type ClientService,
    type LeftClient,
    type ServiceChange,
} from "../types/clientRelationship";

function readPayload<T>(data: unknown, parse: (value: unknown) => T | null, message: string): T {
    const parsed = parse(data);
    if (parsed == null) throw new Error(message);
    return parsed;
}

function serviceTags(orgId: number, clientId: number) {
    return [
        { type: "Client" as const, id: clientId },
        { type: "Client" as const, id: "LIST" },
        { type: "Client" as const, id: "LIST_WITH_METRICS" },
        { type: "Client" as const, id: "LEFT" },
        { type: "Organization" as const, id: orgId },
        ...AGENDA_TAGS,
    ];
}

export interface LeaveClientArg {
    orgId: number;
    clientId: number;
    requestId: string;
    leftReason: LeaveReason;
    leftReasonNote?: string;
}

export interface ServiceChangeArg {
    orgId: number;
    clientId: number;
    requestId: string;
}

/** Centro y entrenador solo viajan cuando los que tenía ya no valen. */
export interface ReactivateClientArg extends ServiceChangeArg {
    gymId?: number;
    trainerId?: number | null;
    /** Qué se hace con las citas que coinciden con otras. */
    appointments?: AppointmentDecision[];
}

export const relationshipApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getClientService: builder.query<ClientService, { orgId: number; clientId: number }>({
            query: ({ orgId, clientId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/service`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseClientService, "Respuesta de baja incompleta"),
            providesTags: (_result, _error, arg) => [{ type: "Client", id: arg.clientId }],
        }),
        getLeftClients: builder.query<LeftClient[], number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/clients/left`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseLeftClients, "Respuesta de bajas incompleta"),
            providesTags: [{ type: "Client", id: "LEFT" }],
        }),
        leaveClient: builder.mutation<ServiceChange, LeaveClientArg>({
            query: ({ orgId, clientId, requestId, leftReason, leftReasonNote }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/leave`,
                method: "POST",
                body: {
                    left_reason: leftReason,
                    ...(leftReasonNote ? { left_reason_note: leftReasonNote } : {}),
                },
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseServiceChange, "Respuesta de baja incompleta"),
            invalidatesTags: (_result, _error, arg) => serviceTags(arg.orgId, arg.clientId),
        }),
        undoLeave: builder.mutation<
            ServiceChange,
            { orgId: number; clientId: number; leftEventId: number; requestId: string }
        >({
            query: ({ orgId, clientId, leftEventId, requestId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/leave/undo`,
                method: "POST",
                body: { left_event_id: leftEventId },
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseServiceChange, "Respuesta de baja incompleta"),
            invalidatesTags: (_result, _error, arg) => serviceTags(arg.orgId, arg.clientId),
        }),
        reactivateClient: builder.mutation<ServiceChange, ReactivateClientArg>({
            query: ({ orgId, clientId, requestId, gymId, trainerId, appointments }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/reactivate`,
                method: "POST",
                body: {
                    ...(gymId == null ? {} : { gym_id: gymId }),
                    ...(trainerId == null ? {} : { trainer_id: trainerId }),
                    ...appointmentsBody(appointments),
                },
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseServiceChange, "Respuesta de baja incompleta"),
            invalidatesTags: (_result, _error, arg) => serviceTags(arg.orgId, arg.clientId),
        }),
        pauseClient: builder.mutation<ServiceChange, ServiceChangeArg>({
            query: ({ orgId, clientId, requestId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/pause`,
                method: "POST",
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseServiceChange, "Respuesta de pausa incompleta"),
            invalidatesTags: (_result, _error, arg) => serviceTags(arg.orgId, arg.clientId),
        }),
        resumeClient: builder.mutation<ServiceChange, ServiceChangeArg>({
            query: ({ orgId, clientId, requestId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/resume`,
                method: "POST",
                headers: { "X-Request-ID": requestId },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseServiceChange, "Respuesta de pausa incompleta"),
            invalidatesTags: (_result, _error, arg) => serviceTags(arg.orgId, arg.clientId),
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetClientServiceQuery,
    useGetLeftClientsQuery,
    useLeaveClientMutation,
    useUndoLeaveMutation,
    useReactivateClientMutation,
    usePauseClientMutation,
    useResumeClientMutation,
} = relationshipApi;
