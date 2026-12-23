/**
 * clientTrainerApi.ts — Asignar, reasignar y quitar a quien lleva clientes, y sus citas.
 * Contexto: sale de organizationsApi.ts, que pasa de 600 líneas y no puede crecer.
 * Notas de mantenimiento: todo cambio de entrenador mueve citas, así que también caduca la agenda
 * (AGENDA_TAGS). Las citas se leen con POST porque un centro entero no cabe en la URL.
 * @author Frontend Team
 * @since 9.2.0
 */

import { baseApi } from "./baseApi";
import {
    appointmentsBody,
    futureAppointmentsBody,
    parseFutureAppointments,
    type AppointmentDecision,
    type AppointmentRef,
    type FutureAppointment,
    type FutureAppointmentsArg,
} from "../organization/appointmentHandover";
import { parseMemberRemovalPreview, type MemberRemovalPreview } from "../organization/memberRemoval";
import { parseResponsibleSaved } from "../organization/responsibleSeat";

export const AGENDA_TAGS = [
    { type: "ScheduledSession" as const, id: "LIST" },
    { type: "CalendarEvent" as const, id: "LIST" },
];

export interface AssignClientArg {
    orgId: number;
    clientId: number;
    trainerId: number;
    appointments?: AppointmentDecision[];
}

export interface RemoveMemberArg {
    orgId: number;
    userId: number;
    destinationTrainerId?: number;
    releaseClients?: boolean;
    appointments?: AppointmentDecision[];
}

function read<T>(data: unknown, parse: (value: unknown) => T | null, message: string): T {
    const parsed = parse(data);
    if (parsed == null) throw new Error(message);
    return parsed;
}

function changedTags(orgId: number) {
    return [{ type: "Organization" as const, id: orgId }, ...AGENDA_TAGS];
}

export const clientTrainerApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        assignOrgClient: builder.mutation<{ detail: string }, AssignClientArg>({
            query: ({ orgId, clientId, trainerId, appointments }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/assign`,
                method: "POST",
                body: { trainer_id: trainerId, ...appointmentsBody(appointments) },
            }),
            transformResponse: (data: unknown) =>
                read(data, parseResponsibleSaved, "Respuesta de responsable incompleta"),
            invalidatesTags: (_result, _error, { orgId }) => changedTags(orgId),
        }),
        reassignOrgClient: builder.mutation<{ detail: string }, AssignClientArg & { previousTrainerId: number }>({
            query: ({ orgId, clientId, trainerId, previousTrainerId, appointments }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/reassign`,
                method: "POST",
                body: {
                    new_trainer_id: trainerId,
                    old_trainer_id: previousTrainerId,
                    ...appointmentsBody(appointments),
                },
            }),
            transformResponse: (data: unknown) =>
                read(data, parseResponsibleSaved, "Respuesta de responsable incompleta"),
            invalidatesTags: (_result, _error, { orgId }) => changedTags(orgId),
        }),
        /** El cliente sigue en la empresa. Sus citas quedan a la espera de quien le asignen. */
        releaseOrgClient: builder.mutation<{ detail: string }, { orgId: number; clientId: number }>({
            query: ({ orgId, clientId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/release`,
                method: "POST",
            }),
            transformResponse: (data: unknown) =>
                read(data, parseResponsibleSaved, "Respuesta de responsable incompleta"),
            invalidatesTags: (_result, _error, { orgId }) => changedTags(orgId),
        }),
        getMemberRemoval: builder.query<MemberRemovalPreview, { orgId: number; userId: number }>({
            query: ({ orgId, userId }) => ({
                url: `/organizations/${orgId}/members/${userId}/removal`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                read(data, parseMemberRemovalPreview, "Respuesta de baja incompleta"),
        }),
        removeOrgMember: builder.mutation<{ detail: string }, RemoveMemberArg>({
            query: ({ orgId, userId, destinationTrainerId, releaseClients, appointments }) => ({
                url: `/organizations/${orgId}/members/${userId}/remove`,
                method: "POST",
                body: {
                    destination_trainer_id: destinationTrainerId ?? null,
                    release_clients: releaseClients === true,
                    ...appointmentsBody(appointments),
                },
            }),
            transformResponse: (data: unknown) =>
                read(data, parseResponsibleSaved, "Respuesta de baja incompleta"),
            invalidatesTags: (_result, _error, { orgId }) => changedTags(orgId),
        }),
        getFutureAppointments: builder.query<FutureAppointment[], FutureAppointmentsArg>({
            query: (arg) => ({
                url: `/organizations/${arg.orgId}/clients/future-appointments`,
                method: "POST",
                body: futureAppointmentsBody(arg),
            }),
            transformResponse: parseFutureAppointments,
            providesTags: AGENDA_TAGS,
            keepUnusedDataFor: 0,
        }),
        cancelAppointment: builder.mutation<unknown, AppointmentRef>({
            query: ({ kind, id }) => ({
                url: kind === "session" ? `/scheduling/sessions/${id}` : `/calendar/events/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, { kind, id }) => [
                { type: kind === "session" ? ("ScheduledSession" as const) : ("CalendarEvent" as const), id },
                ...AGENDA_TAGS,
            ],
        }),
    }),
    overrideExisting: false,
});

export const {
    useAssignOrgClientMutation,
    useReassignOrgClientMutation,
    useReleaseOrgClientMutation,
    useGetMemberRemovalQuery,
    useRemoveOrgMemberMutation,
    useGetFutureAppointmentsQuery,
    useLazyGetFutureAppointmentsQuery,
    useCancelAppointmentMutation,
} = clientTrainerApi;
