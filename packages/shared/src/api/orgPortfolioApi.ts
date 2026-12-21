/**
 * orgPortfolioApi.ts — Lectura de cartera para Estadísticas.
 */

import { baseApi } from "./baseApi";
import { parseOrgPortfolio, type OrgPortfolio } from "../types/orgPortfolio";
import type { OrgEvolutionRange } from "../types/orgEvolution";

export interface OrgPortfolioQuery {
    orgId: number;
    gymId?: number;
    trainerId?: number;
    range: OrgEvolutionRange;
    start?: string;
    end?: string;
}

function readPayload(data: unknown): OrgPortfolio {
    const parsed = parseOrgPortfolio(data);
    if (parsed == null) throw new Error("Respuesta de cartera incompleta");
    return parsed;
}

export const orgPortfolioApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getOrgSupervisionPortfolio: builder.query<OrgPortfolio, OrgPortfolioQuery>({
            query: ({ orgId, gymId, trainerId, range, start, end }) => ({
                url: `/organizations/${orgId}/supervision/portfolio`,
                method: "GET",
                params: {
                    range,
                    ...(gymId != null ? { gym_id: gymId } : {}),
                    ...(trainerId != null ? { trainer_id: trainerId } : {}),
                    ...(start != null && end != null ? { start, end } : {}),
                },
            }),
            transformResponse: (data: unknown) => readPayload(data),
            providesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
    }),
    overrideExisting: false,
});

export const { useGetOrgSupervisionPortfolioQuery } = orgPortfolioApi;