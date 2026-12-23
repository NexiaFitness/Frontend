/**
 * api.ts — Reexportaciones de @nexia/shared (api).
 * Contexto: barril por dominio; el punto de entrada público es index.ts.
 * Notas de mantenimiento: sin lógica; solo export *.
 * @author Frontend Team
 * @since 8.0.0
 */

// API
export * from "../api/authApi";
export * from "../api/baseApi";
export * from "../api/authRefreshPlatform";
export * from "../api/clientsApi";
export * from "../api/physicalTestsApi";

export * from "../api/invitationsApi";
export * from "../api/sessionLoadApi";
export * from "../api/adminApi";
export * from "../api/adminCatalogApi";
export * from "../types/exerciseContract";
export * from "../api/adminUsersApi";
export * from "../types/adminUsers";
export * from "../api/adminTaxonomiesApi";
export * from "../types/adminTaxonomies";
export * from "../api/adminPhysicalTestsApi";
export * from "../types/adminPhysicalTests";
export * from "../api/adminOrganizationsApi";
export * from "../types/adminOrganizations";
export * from "../api/organizationsApi";
export * from "../api/orgWindowApi";
export * from "../api/orgEvolutionApi";
export * from "../api/orgPortfolioApi";
export * from "../types/organization";
export * from "../types/orgPortal";
export * from "../types/orgSupervision";
export * from "../types/orgWindow";
export * from "../types/orgEvolution";
export * from "../types/orgClientChange";
export * from "../types/orgCompare";
export * from "../types/orgPortfolio";
export * from "../types/orgClientHistory";
export * from "../organization/orgClientHistoryDisplay";
export * from "../types/orgAthleteInvite";
export * from "../types/orgProfessionalInvite";
export * from "../types/orgBusiness";
export * from "../types/orgCoaching";
export * from "../organization/responsibleSeat";
export * from "../organization/appointmentHandover";
export * from "../organization/clientTransfer";
export * from "../organization/orgRecordStart";
export * from "../organization/centerScopeCount";
export * from "../organization/resolveVisibleGym";
export * from "../organization/memberRemoval";
export * from "../organization/orgStatisticsMath";
export * from "../organization/orgCompareDisplay";
export * from "../organization/orgClientChangeCopy";
export * from "../organization/orgCompareSelection";
export { applyRememberedOrganization } from "../store/applyRememberedOrganization";
export * from "../api/adminDashboardApi";
export * from "../types/adminDashboard";
export {
    ADMIN_REASON_MIN_LENGTH,
    canSuspendLastAdmin,
    canSuspendSelf,
    suspendDisabledReason,
    validateAdminReason,
} from "../utils/adminUsers/adminUserPermissions";
export { parseAdminUsersApiError } from "../utils/adminUsers/parseAdminUsersApiError";
export { canRemoveCompanyMembership } from "../utils/adminOrganizations/companyMembership";
export {
    parseAdminTaxonomiesApiError,
    parseTaxonomyDeactivateConflict,
} from "../utils/adminTaxonomies/parseAdminTaxonomiesApiError";
export { parseAdminPhysicalTestsApiError } from "../utils/adminPhysicalTests/parseAdminPhysicalTestsApiError";
export * from "../api/accountApi";
export * from "../api/trainerApi";
export * from "../api/relationshipApi";
export * from "../api/clientTransferApi";
export * from "../api/clientTrainerApi";
export {
    parseClientService,
    parseLeftClients,
    parseServiceChange,
    readServiceStatus,
    splitServiceRoster,
    LEAVE_REASONS,
} from "../types/clientRelationship";
export type {
    ClientService,
    ClientPlacement,
    LeaveReason,
    LeftClient,
    ServiceChange,
    ServiceRosterRow,
    ServiceStatus,
} from "../types/clientRelationship";
export * from "../api/trainingPlansApi";
export {
    useGetSessionsQuery,
} from "../api/sessionsApi";
// Training Sessions API - exported separately to avoid conflicts
export type { GetTrainingSessionsQueryArg, GetTrainingSessionsByClientArg } from "../api/trainingSessionsApi";
export {
    useGetTrainingSessionsQuery,
    useLazyGetTrainingSessionsQuery,
    useGetTrainingSessionsByClientQuery,
    useGetTrainingSessionQuery,
    useGetSessionCoherenceQuery,
    useGetSessionExercisesQuery,
    useGetSessionFeedbackQuery,
    useCreateTrainingSessionMutation,
    useUpdateTrainingSessionMutation,
    useDeleteTrainingSessionMutation,
    useCreateSessionExerciseMutation,
    useReplicateTrainingSessionMutation,
} from "../api/trainingSessionsApi";
export {
    useGetDayExceptionsQuery,
    useCreateDayExceptionMutation,
    useDeleteDayExceptionMutation,
} from "../api/dayExceptionsApi";
export {
    useGetStandaloneSessionsByClientQuery,
    useGetStandaloneSessionQuery,
    useGetStandaloneSessionExercisesQuery,
    useGetStandaloneSessionFeedbackQuery,
    useCreateStandaloneSessionMutation,
    useCreateStandaloneSessionExerciseMutation,
    useUpdateStandaloneSessionMutation,
    useDeleteStandaloneSessionMutation,
} from "../api/standaloneSessionsApi";
export * from "../api/exercisesApi";
export * from "../api/exerciseContentApi";
export * from "../types/exerciseContent";
export { canReadExerciseContent } from "../utils/exerciseContentAccess";
export * from "../api/fatigueApi";
export * from "../api/injuriesApi";
export * from "../api/notificationsApi";
export * from "../api/athleteApi";
export {
    useGetCalendarEventsQuery,
    useLazyGetCalendarEventsQuery,
} from "../api/calendarApi";
export * from "../api";
