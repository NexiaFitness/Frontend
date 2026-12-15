/**
 * orgWindowApi.ts — Ventana cerrada del portal.
 * organizationsApi.ts no puede crecer. Esta lectura vive aquí.
 */

import { baseApi } from "./baseApi";
import { parseOrgWindow, type OrgWindow } from "../types/orgWindow";

function readPayload<T>(data: unknown, parse: (value: unknown) => T | null, message: string): T {
    const parsed = parse(data);
    if (parsed == null) throw new Error(message);
    return parsed;
}

export const orgWindowApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getOrgSupervisionWindow: builder.query<OrgWindow, { orgId: number; gymId?: number }>({
            query: ({ orgId, gymId }) => ({
                url: `/organizations/${orgId}/supervision/window`,
                method: "GET",
                ...(gymId != null ? { params: { gym_id: gymId } } : {}),
            }),
            transformResponse: (data: unknown) =>
                readPayload(data, parseOrgWindow, "Respuesta de la ventana incompleta"),
            providesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
    }),
    overrideExisting: false,
});

export const { useGetOrgSupervisionWindowQuery } = orgWindowApi;
