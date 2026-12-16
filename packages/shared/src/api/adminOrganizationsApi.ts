/**
 * adminOrganizationsApi.ts — RTK Query /admin/organizations* (G1).
 */

import { baseApi } from "./baseApi";
import type {
    AdminAssignAdministratorIn,
    AdminAssignAdministratorOut,
    AdminOrgDetailOut,
    AdminOrgsListParams,
    AdminOrgsPageOut,
} from "../types/adminOrganizations";

function buildOrgsQuery(params: AdminOrgsListParams): string {
    const search = new URLSearchParams();
    search.set("page", String(params.page ?? 1));
    search.set("page_size", String(params.page_size ?? 20));
    if (params.q?.trim()) search.set("q", params.q.trim());
    if (params.plan?.trim()) search.set("plan", params.plan.trim());
    if (params.status) search.set("status", params.status);
    return search.toString();
}

export const adminOrganizationsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        listAdminOrganizations: builder.query<AdminOrgsPageOut, AdminOrgsListParams>({
            query: (params) => `/admin/organizations?${buildOrgsQuery(params)}`,
            providesTags: (result) =>
                result
                    ? [
                          ...result.items.map(({ id }) => ({
                              type: "AdminOrganizations" as const,
                              id,
                          })),
                          { type: "AdminOrganizations" as const, id: "LIST" },
                      ]
                    : [{ type: "AdminOrganizations" as const, id: "LIST" }],
        }),
        getAdminOrganization: builder.query<AdminOrgDetailOut, number>({
            query: (orgId) => `/admin/organizations/${orgId}`,
            providesTags: (_r, _e, id) => [{ type: "AdminOrganizations", id }],
        }),
        /**
         * Baja de un puesto. No vive bajo /admin: es una intervención y el
         * servidor exige el motivo en X-Admin-Reason. Suspender la cuenta
         * es otra operación y no toca este puesto.
         */
        assignOrganizationAdministrator: builder.mutation<
            AdminAssignAdministratorOut,
            { orgId: number; body: AdminAssignAdministratorIn }
        >({
            query: ({ orgId, body }) => ({
                url: `/admin/organizations/${orgId}/assign-administrator`,
                method: "POST",
                body,
            }),
            invalidatesTags: (_r, _e, { orgId }) => [
                { type: "AdminOrganizations", id: orgId },
                { type: "AdminOrganizations", id: "LIST" },
            ],
        }),
        removeOrganizationMember: builder.mutation<
            void,
            { orgId: number; userId: number; reason: string }
        >({
            query: ({ orgId, userId, reason }) => ({
                url: `/organizations/${orgId}/members/${userId}`,
                method: "DELETE",
                headers: { "X-Admin-Reason": reason },
            }),
            invalidatesTags: (_r, _e, { orgId, userId }) => [
                { type: "AdminOrganizations", id: orgId },
                { type: "AdminOrganizations", id: "LIST" },
                { type: "AdminUsers", id: userId },
                { type: "AdminAuditLog", id: "LIST" },
            ],
        }),
    }),
    overrideExisting: false,
});

export const {
    useListAdminOrganizationsQuery,
    useGetAdminOrganizationQuery,
    useAssignOrganizationAdministratorMutation,
    useRemoveOrganizationMemberMutation,
} = adminOrganizationsApi;
