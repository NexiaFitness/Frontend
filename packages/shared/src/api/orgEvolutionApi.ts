/**
 * orgEvolutionApi.ts — Rangos de Estadísticas.
 * organizationsApi.ts y orgWindowApi.ts no pueden crecer. Esta lectura vive aquí.
 */

import { baseApi } from "./baseApi";
import {
    parseOrgCompare,
    type OrgCompare,
    type OrgCompareSubject,
} from "../types/orgCompare";
import { parseOrgEvolution, type OrgEvolution, type OrgEvolutionRange } from "../types/orgEvolution";

export interface OrgEvolutionQuery {
    orgId: number;
    gymId?: number;
    trainerId?: number;
    range: OrgEvolutionRange;
    start?: string;
    end?: string;
    compareSubject?: OrgCompareSubject;
}

function readPayload<T>(data: unknown, parse: (value: unknown) => T | null, message: string): T {
    const parsed = parse(data);
    if (parsed == null) throw new Error(message);
    return parsed;
}

export const orgEvolutionApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getOrgSupervisionEvolution: builder.query<OrgEvolution, OrgEvolutionQuery>({
            query: ({ orgId, gymId, trainerId, range, start, end }) => ({
                url: `/organizations/${orgId}/supervision/evolution`,
                method: "GET",
                params: {
                    range,
                    ...(gymId != null ? { gym_id: gymId } : {}),
                    ...(trainerId != null ? { trainer_id: trainerId } : {}),
                    ...(start != null && end != null ? { start, end } : {}),
                },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseOrgEvolution, "Respuesta de la evolución incompleta"),
            providesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        getOrgSupervisionCompare: builder.query<OrgCompare, OrgEvolutionQuery>({
            serializeQueryArgs: ({ queryArgs }) => ({
                orgId: queryArgs.orgId,
                gymId: queryArgs.gymId ?? null,
                trainerId: queryArgs.trainerId ?? null,
                range: queryArgs.range,
                start: queryArgs.start ?? null,
                end: queryArgs.end ?? null,
                compareSubject: queryArgs.compareSubject ?? "centers",
            }),
            query: ({ orgId, gymId, range, start, end, compareSubject }) => ({
                url: `/organizations/${orgId}/supervision/compare`,
                method: "GET",
                params: {
                    range,
                    ...(gymId != null ? { gym_id: gymId } : {}),
                    ...(compareSubject != null ? { subject: compareSubject } : {}),
                    ...(start != null && end != null ? { start, end } : {}),
                },
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseOrgCompare, "Respuesta de la comparación incompleta"),
            providesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
    }),
    overrideExisting: false,
});

export const { useGetOrgSupervisionCompareQuery, useGetOrgSupervisionEvolutionQuery } = orgEvolutionApi;
