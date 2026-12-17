/**
 * organizationsApi.ts — Organizaciones del usuario y cambio de org activa.
 * Contexto: GET /organizations/me y POST /auth/switch-org/{id} dentro de
 * baseApi. No duplica adminOrganizationsApi (eso es el portal admin).
 * Notas de mantenimiento: el token nuevo se guarda antes de invalidar la
 * caché, para que clientes, planes y sesiones se pidan ya con la org nueva.
 * Las lecturas del portal (dashboard, clientes, actividad, centros) usan el
 * tag Organization y se invalidan al cambiar de empresa.
 * Supera 400 líneas: las mutaciones del portal comparten ese tag. Partir
 * reenviar, cancelar, asignar, reasignar o dejar de entrenar escondería
 * la misma caché.
 * @author Frontend
 * @since v6.3.0
 */

import { baseApi } from "./baseApi";
import { orgSwitched } from "../store/authSlice";
import {
    parseOrgCompanySaved,
    parseOrgRole,
    type OrgCompanySaved,
    type OrganizationWithRoleOut,
    type SwitchOrgArgs,
    type SwitchOrgResponse,
} from "../types/organization";
import { parseCoachingContext, type CoachingContext } from "../types/orgCoaching";
import { parseMemberRemovalPreview, type MemberRemovalPreview } from "../organization/memberRemoval";
import { parseResponsibleSaved } from "../organization/responsibleSeat";
import {
    parseOrgClients,
    parseOrgDashboardMetrics,
    parseOrgGym,
    parseOrgGyms,
    parseOrgTrainerActivity,
    type OrgClientOut,
    type OrgDashboardMetrics,
    type OrgGymSummary,
    type OrgGymWrite,
    type OrgTrainerActivityOut,
} from "../types/orgPortal";
import { parseOrgAthleteInvitation, type OrgAthleteInvitation, type OrgAthleteInvitationCreate } from "../types/orgAthleteInvite";
import {
    parseMemberRoleSaved,
    parseOrgProfessionalInvitation,
    parseOrgProfessionalInvitations,
    type OrgProfessionalInvitation,
    type OrgProfessionalInvitationCreate,
    type OrgProfessionalInvitationPending,
    type OrgProfessionalRole,
} from "../types/orgProfessionalInvite";
import {
    parseBusinessOrganizationCreated,
    type BusinessOrganizationCreated,
} from "../types/orgBusiness";
import {
    parseSupervisionCenters,
    parseSupervisionHome,
    parseSupervisionQueue,
    parseSupervisionRoster,
    parseSupervisionTrainers,
    type SupervisionCenters,
    type SupervisionHome,
    type SupervisionQueueItem,
    type SupervisionRoster,
    type SupervisionTrainer,
} from "../types/orgSupervision";
import { parseOrgClientHistory, type OrgClientHistory } from "../types/orgClientHistory";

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
    "Organization",
] as const;

function readPortalPayload<T>(data: unknown, parse: (value: unknown) => T | null, message: string): T {
    const parsed = parse(data);
    if (parsed == null) {
        throw new Error(message);
    }
    return parsed;
}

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

export type OrgSupervisionQuery =
    | number
    | {
          orgId: number;
          gymId?: number;
      };

type SupervisionTrainersQuery =
    | OrgSupervisionQuery
    | { orgId: number; gymId?: number; includeWithoutClients: true };

function readSupervisionOrgId(arg: OrgSupervisionQuery): number {
    return typeof arg === "number" ? arg : arg.orgId;
}

function supervisionQueryParams(
    arg: OrgSupervisionQuery | { orgId: number; gymId?: number },
): { gym_id?: number } | undefined {
    if (typeof arg === "number") return undefined;
    if (arg.gymId == null) return undefined;
    return { gym_id: arg.gymId };
}

function supervisionTrainersRequest(arg: SupervisionTrainersQuery): {
    orgId: number;
    params?: { gym_id?: number; include_without_clients?: true };
} {
    if (typeof arg === "number") return { orgId: arg };
    const params: { gym_id?: number; include_without_clients?: true } = {};
    if (arg.gymId != null) params.gym_id = arg.gymId;
    if ("includeWithoutClients" in arg && arg.includeWithoutClients) {
        params.include_without_clients = true;
    }
    return {
        orgId: arg.orgId,
        ...(Object.keys(params).length > 0 ? { params } : {}),
    };
}

export const organizationsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMyOrganizations: builder.query<OrganizationWithRoleOut[], void>({
            query: () => ({
                url: "/organizations/me",
                method: "GET",
            }),
            providesTags: (result) =>
                (result ?? []).map((org) => ({ type: "Organization" as const, id: org.id })),
        }),
        updateOrganization: builder.mutation<
            OrgCompanySaved,
            { orgId: number; name: string; description: string | null; billing_email: string | null }
        >({
            query: ({ orgId, name, description, billing_email }) => ({
                url: `/organizations/${orgId}`,
                method: "PATCH",
                body: { name, description, billing_email },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgCompanySaved, "Respuesta de empresa incompleta"),
            async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
                await rememberCompany(dispatch, queryFulfilled);
            },
        }),
        createBusinessOrganization: builder.mutation<BusinessOrganizationCreated, { name: string }>({
            query: (body) => ({
                url: "/organizations/business",
                method: "POST",
                body,
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseBusinessOrganizationCreated, "Respuesta de empresa incompleta"),
        }),
        getOrgDashboard: builder.query<OrgDashboardMetrics, number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/dashboard`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgDashboardMetrics, "Respuesta de dashboard incompleta"),
            providesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
        }),
        getOrgClients: builder.query<OrgClientOut[], number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/clients`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgClients, "Respuesta de clientes incompleta"),
            providesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
        }),
        getOrgTrainerActivity: builder.query<OrgTrainerActivityOut[], number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/trainers/activity`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgTrainerActivity, "Respuesta de actividad incompleta"),
            providesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
        }),
        getOrgSupervisionHome: builder.query<SupervisionHome, OrgSupervisionQuery>({
            query: (arg) => {
                const orgId = readSupervisionOrgId(arg);
                const params = supervisionQueryParams(arg);
                return {
                    url: `/organizations/${orgId}/supervision/home`,
                    method: "GET",
                    ...(params ? { params } : {}),
                };
            },
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseSupervisionHome, "Respuesta de inicio incompleta"),
            providesTags: (_result, _error, arg) => [
                { type: "Organization", id: readSupervisionOrgId(arg) },
            ],
        }),
        getOrgSupervisionQueue: builder.query<SupervisionQueueItem[], OrgSupervisionQuery>({
            query: (arg) => {
                const orgId = readSupervisionOrgId(arg);
                const params = supervisionQueryParams(arg);
                return {
                    url: `/organizations/${orgId}/supervision/queue`,
                    method: "GET",
                    ...(params ? { params } : {}),
                };
            },
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseSupervisionQueue, "Respuesta de atención incompleta"),
            providesTags: (_result, _error, arg) => [
                { type: "Organization", id: readSupervisionOrgId(arg) },
            ],
        }),
        getOrgSupervisionRoster: builder.query<SupervisionRoster, OrgSupervisionQuery>({
            query: (arg) => {
                const orgId = readSupervisionOrgId(arg);
                const params = supervisionQueryParams(arg);
                return {
                    url: `/organizations/${orgId}/supervision/roster`,
                    method: "GET",
                    ...(params ? { params } : {}),
                };
            },
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseSupervisionRoster, "Respuesta de clientes incompleta"),
            providesTags: (_result, _error, arg) => [
                { type: "Organization", id: readSupervisionOrgId(arg) },
            ],
        }),
        getOrgClientHistory: builder.query<
            OrgClientHistory,
            { orgId: number; clientId: number }
        >({
            query: ({ orgId, clientId }) => ({
                url: `/organizations/${orgId}/supervision/clients/${clientId}/history`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgClientHistory, "Respuesta de historial incompleta"),
            providesTags: (_result, _error, arg) => [
                { type: "Organization", id: arg.orgId },
            ],
        }),
        getOrgSupervisionCenters: builder.query<SupervisionCenters, number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/supervision/centers`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseSupervisionCenters, "Respuesta de centros incompleta"),
            providesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
        }),
        getOrgSupervisionTrainers: builder.query<SupervisionTrainer[], SupervisionTrainersQuery>({
            query: (arg) => {
                const request = supervisionTrainersRequest(arg);
                return {
                    url: `/organizations/${request.orgId}/supervision/trainers`,
                    method: "GET",
                    ...(request.params ? { params: request.params } : {}),
                };
            },
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseSupervisionTrainers, "Respuesta de equipo incompleta"),
            providesTags: (_result, _error, arg) => [
                { type: "Organization", id: supervisionTrainersRequest(arg).orgId },
            ],
        }),
        assignOrgClient: builder.mutation<
            { detail: string },
            { orgId: number; clientId: number; trainerId: number }
        >({
            query: ({ orgId, clientId, trainerId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/assign`,
                method: "POST",
                body: { trainer_id: trainerId },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseResponsibleSaved, "Respuesta de responsable incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        reassignOrgClient: builder.mutation<
            { detail: string },
            { orgId: number; clientId: number; trainerId: number; previousTrainerId: number }
        >({
            query: ({ orgId, clientId, trainerId, previousTrainerId }) => ({
                url: `/organizations/${orgId}/clients/${clientId}/reassign`,
                method: "POST",
                body: { new_trainer_id: trainerId, old_trainer_id: previousTrainerId },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseResponsibleSaved, "Respuesta de responsable incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        getMemberRemoval: builder.query<
            MemberRemovalPreview,
            { orgId: number; userId: number }
        >({
            query: ({ orgId, userId }) => ({
                url: `/organizations/${orgId}/members/${userId}/removal`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseMemberRemovalPreview, "Respuesta de baja incompleta"),
        }),
        removeOrgMember: builder.mutation<
            { detail: string },
            {
                orgId: number;
                userId: number;
                destinationTrainerId?: number;
                releaseClients?: boolean;
            }
        >({
            query: ({ orgId, userId, destinationTrainerId, releaseClients }) => ({
                url: `/organizations/${orgId}/members/${userId}/remove`,
                method: "POST",
                body: {
                    destination_trainer_id: destinationTrainerId ?? null,
                    release_clients: releaseClients === true,
                },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseResponsibleSaved, "Respuesta de baja incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        sendOrgAthleteInvitation: builder.mutation<
            OrgAthleteInvitation,
            { orgId: number; body: OrgAthleteInvitationCreate }
        >({
            query: ({ orgId, body }) => ({
                url: `/organizations/${orgId}/athlete-invitations`,
                method: "POST",
                body,
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgAthleteInvitation, "Respuesta de invitación incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        updateOrgMemberRole: builder.mutation<
            { user_id: number; role: OrgProfessionalRole },
            { orgId: number; userId: number; role: OrgProfessionalRole }
        >({
            query: ({ orgId, userId, role }) => ({
                url: `/organizations/${orgId}/members/${userId}`,
                method: "PATCH",
                body: { role },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseMemberRoleSaved, "Respuesta de puesto incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        setOrgMemberGyms: builder.mutation<
            null,
            { orgId: number; userId: number; access_all_gyms: boolean; gym_ids: number[] }
        >({
            query: ({ orgId, userId, access_all_gyms, gym_ids }) => ({
                url: `/organizations/${orgId}/members/${userId}/gyms`,
                method: "PUT",
                body: { access_all_gyms, gym_ids },
            }),
            transformResponse: () => null,
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        saveOrgMemberAccess: builder.mutation<
            { user_id: number; role: OrgProfessionalRole },
            {
                orgId: number;
                userId: number;
                role: OrgProfessionalRole;
                access_all_gyms: boolean;
                gym_ids: number[];
            }
        >({
            query: ({ orgId, userId, role, access_all_gyms, gym_ids }) => ({
                url: `/organizations/${orgId}/members/${userId}/access`,
                method: "PUT",
                body: { role, access_all_gyms, gym_ids },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseMemberRoleSaved, "Respuesta de puesto incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        sendOrgProfessionalInvitation: builder.mutation<
            OrgProfessionalInvitation,
            { orgId: number; body: OrgProfessionalInvitationCreate }
        >({
            query: ({ orgId, body }) => ({
                url: `/organizations/${orgId}/professional-invitations`,
                method: "POST",
                body,
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(
                    data,
                    parseOrgProfessionalInvitation,
                    "Respuesta de invitación incompleta",
                ),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        getOrgProfessionalInvitations: builder.query<OrgProfessionalInvitationPending[], number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/professional-invitations`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(
                    data,
                    parseOrgProfessionalInvitations,
                    "Respuesta de invitaciones incompleta",
                ),
            providesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
        }),
        resendOrgProfessionalInvitation: builder.mutation<
            OrgProfessionalInvitation,
            { orgId: number; invitationId: number }
        >({
            query: ({ orgId, invitationId }) => ({
                url: `/organizations/${orgId}/professional-invitations/${invitationId}/resend`,
                method: "POST",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(
                    data,
                    parseOrgProfessionalInvitation,
                    "Respuesta de invitación incompleta",
                ),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        cancelOrgProfessionalInvitation: builder.mutation<
            OrgProfessionalInvitation,
            { orgId: number; invitationId: number }
        >({
            query: ({ orgId, invitationId }) => ({
                url: `/organizations/${orgId}/professional-invitations/${invitationId}/cancel`,
                method: "POST",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(
                    data,
                    parseOrgProfessionalInvitation,
                    "Respuesta de invitación incompleta",
                ),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        getOrgGyms: builder.query<OrgGymSummary[], number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/gyms`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgGyms, "Respuesta de centros incompleta"),
            providesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
        }),
        createOrgGym: builder.mutation<OrgGymSummary, { orgId: number } & OrgGymWrite>({
            query: ({ orgId, name, address }) => ({
                url: `/organizations/${orgId}/gyms`,
                method: "POST",
                body: { name, address },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgGym, "Respuesta de centro incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        updateOrgGym: builder.mutation<OrgGymSummary, { orgId: number; gymId: number } & OrgGymWrite>({
            query: ({ orgId, gymId, name, address }) => ({
                url: `/organizations/${orgId}/gyms/${gymId}`,
                method: "PATCH",
                body: { name, address },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseOrgGym, "Respuesta de centro incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        archiveOrgGym: builder.mutation<void, { orgId: number; gymId: number }>({
            query: ({ orgId, gymId }) => ({
                url: `/organizations/${orgId}/gyms/${gymId}/archive`,
                method: "POST",
            }),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
        }),
        startOrgCoaching: builder.mutation<CoachingContext, number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/coaching`,
                method: "POST",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseCoachingContext, "Respuesta de entrenamiento incompleta"),
            invalidatesTags: (_result, _error, orgId) => [{ type: "Organization", id: orgId }],
            async onQueryStarted(_orgId, { dispatch, queryFulfilled }) {
                await rememberCoaching(dispatch, queryFulfilled);
            },
        }),
        dismissOrgCoachingOffer: builder.mutation<CoachingContext, number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/coaching-offer/dismiss`,
                method: "POST",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseCoachingContext, "Respuesta de entrenamiento incompleta"),
            async onQueryStarted(_orgId, { dispatch, queryFulfilled }) {
                await rememberCoaching(dispatch, queryFulfilled);
            },
        }),
        getStopCoaching: builder.query<MemberRemovalPreview, number>({
            query: (orgId) => ({
                url: `/organizations/${orgId}/coaching/stop`,
                method: "GET",
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseMemberRemovalPreview, "Respuesta de entrenamiento incompleta"),
        }),
        stopOrgCoaching: builder.mutation<
            CoachingContext,
            { orgId: number; destinationTrainerId?: number; releaseClients?: boolean }
        >({
            query: ({ orgId, destinationTrainerId, releaseClients }) => ({
                url: `/organizations/${orgId}/coaching/stop`,
                method: "POST",
                body: {
                    destination_trainer_id: destinationTrainerId ?? null,
                    release_clients: releaseClients === true,
                },
            }),
            transformResponse: (data: unknown) =>
                readPortalPayload(data, parseCoachingContext, "Respuesta de entrenamiento incompleta"),
            invalidatesTags: (_result, _error, arg) => [{ type: "Organization", id: arg.orgId }],
            async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
                await rememberCoaching(dispatch, queryFulfilled);
            },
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

export const {
    useGetMyOrganizationsQuery,
    useUpdateOrganizationMutation,
    useCreateBusinessOrganizationMutation,
    useGetOrgDashboardQuery,
    useGetOrgClientsQuery,
    useGetOrgTrainerActivityQuery,
    useGetOrgSupervisionHomeQuery,
    useGetOrgSupervisionCentersQuery,
    useGetOrgSupervisionQueueQuery,
    useGetOrgSupervisionRosterQuery,
    useGetOrgClientHistoryQuery,
    useGetOrgSupervisionTrainersQuery,
    useGetOrgGymsQuery,
    useCreateOrgGymMutation,
    useUpdateOrgGymMutation,
    useArchiveOrgGymMutation,
    useAssignOrgClientMutation,
    useReassignOrgClientMutation,
    useGetMemberRemovalQuery,
    useRemoveOrgMemberMutation,
    useSendOrgAthleteInvitationMutation,
    useUpdateOrgMemberRoleMutation,
    useSetOrgMemberGymsMutation,
    useSaveOrgMemberAccessMutation,
    useSendOrgProfessionalInvitationMutation,
    useGetOrgProfessionalInvitationsQuery,
    useResendOrgProfessionalInvitationMutation,
    useCancelOrgProfessionalInvitationMutation,
    useStartOrgCoachingMutation,
    useDismissOrgCoachingOfferMutation,
    useGetStopCoachingQuery,
    useStopOrgCoachingMutation,
    useSwitchOrganizationMutation,
} = organizationsApi;

async function rememberCompany(
    dispatch: (action: unknown) => void,
    queryFulfilled: Promise<{ data: OrgCompanySaved }>,
): Promise<void> {
    try {
        const { data } = await queryFulfilled;
        dispatch(
            organizationsApi.util.updateQueryData("getMyOrganizations", undefined, (draft) => {
                const row = draft.find((item) => item.id === data.id);
                if (row == null) return;
                row.name = data.name;
                row.description = data.description;
                row.billing_email = data.billing_email;
            }),
        );
    } catch {
        // The form shows the request error. The list stays as it was.
    }
}

async function rememberCoaching(
    dispatch: (action: unknown) => void,
    queryFulfilled: Promise<{ data: CoachingContext }>,
): Promise<void> {
    try {
        const { data } = await queryFulfilled;
        dispatch(
            organizationsApi.util.updateQueryData("getMyOrganizations", undefined, (draft) => {
                const row = draft.find((item) => item.id === data.organization_id);
                if (row == null) return;
                row.coaches_clients = data.coaches_clients;
                row.coaching_offer_dismissed = data.coaching_offer_dismissed;
                row.has_own_clients = data.has_own_clients;
            }),
        );
    } catch {
        // The screen shows the request error. The list stays as it was.
    }
}
