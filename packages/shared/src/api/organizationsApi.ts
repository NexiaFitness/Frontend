/**
 * organizationsApi.ts — Organizaciones del usuario y cambio de org activa.
 * Contexto: GET /organizations/me y POST /auth/switch-org/{id} dentro de
 * baseApi. No duplica adminOrganizationsApi (eso es el portal admin).
 * Notas de mantenimiento: el token nuevo se guarda antes de invalidar la
 * caché, para que clientes, planes y sesiones se pidan ya con la org nueva.
 * @author Frontend
 * @since v6.3.0
 */

import { baseApi } from "./baseApi";
import { orgSwitched } from "../store/authSlice";
import {
    parseOrgRole,
    type OrganizationWithRoleOut,
    type SwitchOrgArgs,
    type SwitchOrgResponse,
} from "../types/organization";

/** Caché que cambia de empresa a empresa. Un tag sin id invalida todas sus entradas. */
const ORG_SCOPED_CACHE = [
    "Client",
    "TrainingPlan",
    "TrainingPlanTemplate",
    "TrainingPlanInstance",
    "TrainingPlanSummary",
    "TrainingPlanMonthlySummary",
    "TrainingPlanWeeklySummary",
    "TrainingPlanAdherenceStats",
    "MonthlyPlan",
    "Milestone",
    "PlanPeriodBlock",
    "WeeklyStructure",
    "DayException",
    "TrainingSession",
    "StandaloneSession",
    "ScheduledSession",
    "SessionTemplate",
    "SessionBlock",
    "SessionBlockExercise",
    "SessionExercise",
    "TemplateProgram",
    "TemplateProgramBlock",
    "TemplateProgramSession",
    "TemplateProgramWeeklyStructure",
    "SessionRecommendations",
    "CalendarEvent",
] as const;

function readSwitchOrgResponse(data: unknown): SwitchOrgResponse | null {
    if (!data || typeof data !== "object") return null;
    const body = data as Record<string, unknown>;
    if (typeof body.access_token !== "string" || body.access_token.length === 0) return null;
    if (typeof body.token_type !== "string") return null;
    if (typeof body.active_org_id !== "number" || !Number.isInteger(body.active_org_id)) return null;
    const orgRole = parseOrgRole(body.org_role);
    if (orgRole == null) return null;
    if (body.refresh_token !== undefined && typeof body.refresh_token !== "string") return null;
    return {
        access_token: body.access_token,
        token_type: body.token_type,
        active_org_id: body.active_org_id,
        org_role: orgRole,
        ...(typeof body.refresh_token === "string" ? { refresh_token: body.refresh_token } : {}),
    };
}

export const organizationsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMyOrganizations: builder.query<OrganizationWithRoleOut[], void>({
            query: () => ({
                url: "/organizations/me",
                method: "GET",
            }),
        }),
        switchOrganization: builder.mutation<SwitchOrgResponse, SwitchOrgArgs>({
            async queryFn(arg, api, _extraOptions, baseQuery) {
                const result = await baseQuery({
                    url: `/auth/switch-org/${arg.orgId}`,
                    method: "POST",
                    body: arg.refresh_token ? { refresh_token: arg.refresh_token } : {},
                    headers: { "Content-Type": "application/json" },
                });
                if (result.error) return { error: result.error };
                const data = readSwitchOrgResponse(result.data);
                if (!data) {
                    return { error: { status: 500, data: "Respuesta de switch-org incompleta" } };
                }
                api.dispatch(
                    orgSwitched({
                        accessToken: data.access_token,
                        refreshToken: data.refresh_token,
                        activeOrgId: data.active_org_id,
                        orgRole: data.org_role,
                    })
                );
                return { data };
            },
            invalidatesTags: ORG_SCOPED_CACHE.map((type) => ({ type })),
        }),
    }),
    overrideExisting: false,
});

export const { useGetMyOrganizationsQuery, useSwitchOrganizationMutation } = organizationsApi;
