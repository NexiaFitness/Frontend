// Analytics (lógica pura plan / bloques)
export * from "./analytics/planBlockAnalytics";

// API
export * from "./api/authApi";
export * from "./api/baseApi";
export * from "./api/authRefreshPlatform";
export * from "./api/clientsApi";
export * from "./api/invitationsApi";
export * from "./api/sessionLoadApi";
export * from "./api/adminApi";
export * from "./api/adminCatalogApi";
export * from "./types/exerciseContract";
export * from "./api/adminUsersApi";
export * from "./types/adminUsers";
export * from "./api/adminTaxonomiesApi";
export * from "./types/adminTaxonomies";
export * from "./api/adminPhysicalTestsApi";
export * from "./types/adminPhysicalTests";
export * from "./api/adminOrganizationsApi";
export * from "./types/adminOrganizations";
export * from "./api/organizationsApi";
export * from "./api/orgWindowApi";
export * from "./api/orgEvolutionApi";
export * from "./api/orgPortfolioApi";
export * from "./types/organization";
export * from "./types/orgPortal";
export * from "./types/orgSupervision";
export * from "./types/orgWindow";
export * from "./types/orgEvolution";
export * from "./types/orgCompare";
export * from "./types/orgPortfolio";
export * from "./types/orgAthleteInvite";
export * from "./types/orgProfessionalInvite";
export * from "./types/orgBusiness";
export * from "./types/orgCoaching";
export * from "./organization/responsibleSeat";
export * from "./organization/centerScopeCount";
export * from "./organization/resolveVisibleGym";
export * from "./organization/memberRemoval";
export { applyRememberedOrganization } from "./store/applyRememberedOrganization";
export * from "./api/adminDashboardApi";
export * from "./types/adminDashboard";
export {
    ADMIN_REASON_MIN_LENGTH,
    canSuspendLastAdmin,
    canSuspendSelf,
    suspendDisabledReason,
    validateAdminReason,
} from "./utils/adminUsers/adminUserPermissions";
export { parseAdminUsersApiError } from "./utils/adminUsers/parseAdminUsersApiError";
export { canRemoveCompanyMembership } from "./utils/adminOrganizations/companyMembership";
export {
    parseAdminTaxonomiesApiError,
    parseTaxonomyDeactivateConflict,
} from "./utils/adminTaxonomies/parseAdminTaxonomiesApiError";
export { parseAdminPhysicalTestsApiError } from "./utils/adminPhysicalTests/parseAdminPhysicalTestsApiError";
export * from "./api/accountApi";
export * from "./api/trainerApi";
export * from "./api/relationshipApi";
export {
    parseClientService,
    parseLeftClients,
    parseServiceChange,
    readServiceStatus,
    splitServiceRoster,
    LEAVE_REASONS,
} from "./types/clientRelationship";
export type {
    ClientService,
    LeaveReason,
    LeftClient,
    ServiceChange,
    ServiceRosterRow,
    ServiceStatus,
} from "./types/clientRelationship";
export * from "./api/trainingPlansApi";
export {
    useGetSessionsQuery,
} from "./api/sessionsApi";
// Training Sessions API - exported separately to avoid conflicts
export type { GetTrainingSessionsQueryArg, GetTrainingSessionsByClientArg } from "./api/trainingSessionsApi";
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
} from "./api/trainingSessionsApi";
export {
    useGetDayExceptionsQuery,
    useCreateDayExceptionMutation,
    useDeleteDayExceptionMutation,
} from "./api/dayExceptionsApi";
export {
    useGetStandaloneSessionsByClientQuery,
    useGetStandaloneSessionQuery,
    useGetStandaloneSessionExercisesQuery,
    useGetStandaloneSessionFeedbackQuery,
    useCreateStandaloneSessionMutation,
    useCreateStandaloneSessionExerciseMutation,
    useUpdateStandaloneSessionMutation,
    useDeleteStandaloneSessionMutation,
} from "./api/standaloneSessionsApi";
export * from "./api/exercisesApi";
export * from "./api/exerciseContentApi";
export * from "./types/exerciseContent";
export { canReadExerciseContent } from "./utils/exerciseContentAccess";
export * from "./api/fatigueApi";
export * from "./api/injuriesApi";
export * from "./api/notificationsApi";
export * from "./api/athleteApi";
export {
    useGetCalendarEventsQuery,
    useLazyGetCalendarEventsQuery,
} from "./api/calendarApi";
export * from "./api";

// Store
export * from "./store/authSlice";
export * from "./store";

// Store - Clients (explicit exports to avoid naming conflicts)
export {
    // Actions
    setClients,
    addClient,
    updateClientInList,
    removeClientFromList,
    setSelectedClient,
    setFilters,
    setPage,
    resetClientsState,
    
    // Async thunks
    clearSelectedClient,
    applyFiltersWithDebounce,
    
    // Renamed actions to avoid conflicts
    setLoading as setClientsLoading,
    setCreating as setClientsCreating,
    setUpdating as setClientsUpdating,
    setDeleting as setClientsDeleting,
    setError as setClientsError,
    clearError as clearClientsError,
    
    // Selectors
    selectClients,
    selectClientsList,
    selectSelectedClient,
    selectClientsLoading,
    selectClientsCreating,
    selectClientsUpdating,
    selectClientsDeleting,
    selectClientsError,
    selectClientsFilters,
    selectClientsPagination,
    selectActiveClientsCount,
    selectClientsAnyLoading,
    
    // Default export
    default as clientsReducer,
} from "./store/clientsSlice";

// Store - Training Plans (explicit exports to avoid naming conflicts)
export {
    // Actions
    setTrainingPlans,
    addTrainingPlan,
    updateTrainingPlanInList,
    removeTrainingPlanFromList,
    setSelectedPlan,
    resetTrainingPlansState,
    
    // Async thunks
    clearSelectedPlan,
    applyPlanFiltersWithDebounce,
    
    // Renamed actions to avoid conflicts
    setFilters as setTrainingPlanFilters,
    setLoading as setTrainingPlansLoading,
    setCreating as setTrainingPlansCreating,
    setUpdating as setTrainingPlansUpdating,
    setDeleting as setTrainingPlansDeleting,
    setError as setTrainingPlansError,
    clearError as clearTrainingPlansError,
    
    // Selectors
    selectTrainingPlans,
    selectTrainingPlansList,
    selectSelectedPlan,
    selectTrainingPlansLoading,
    selectTrainingPlansCreating,
    selectTrainingPlansUpdating,
    selectTrainingPlansDeleting,
    selectTrainingPlansError,
    selectTrainingPlansFilters,
    selectActivePlansCount,
    selectTrainingPlansAnyLoading,
    
    // Default export
    default as trainingPlansReducer,
} from "./store/trainingPlansSlice";

// Tipos
export * from "./types/auth";
export * from "./types/client";
export * from "./types/invitation";
export * from "./types/athleteOnboarding";
export * from "./types/clientOnboarding";
export * from "./types/clientStats";
export * from "./types/trainer";
export {
    TRAINER_OCCUPATION_CATALOG_LABELS,
    TRAINER_SPECIALTY_CATALOG_LABELS,
    getTrainerOccupationLabel,
    getTrainerModalityLabel,
    getTrainerSpecialtyLabel,
    toTrainerCatalogOptions,
} from "./utils/trainerCatalogLabels";
export * from "./types/exercise";
export * from "./exercises";
export * from "./types/exerciseLoadType";
export * from "./types/account";
export * from "./types/progress";
export * from "./types/training";
export * from "./types/notification";
export * from "./training/trainingPlanEditor";
export * from "./training/activePeriodBlock";
export * from "./training/planAssignmentResolve";
export * from "./training/clientSessionsOnDate";
export * from "./training/sessionDayCoexistenceCopy";
export * from "./training/weeklyStructureSessionDrift";
export * from "./training/trainingPlanLifecycle";
export * from "./training/weeklyVolumeTarget";
export * from "./training/volumeIntensityContext";
export * from "./training/sessionVolumeIntensityPrefill";
export * from "./training/volumeDisplay";
export * from "./training/weeklyVolumePanelModel";
export * from "./training/weeklyVolumePanelPresentation";
export * from "./training/templateProgramPresentation";
export * from "./clients/clientDisplayPresentation";
export {
    mondayOfIsoWeekContaining,
    formatWeekRangeLabelEs,
    sundayOfWeekFromMondayYmd,
} from "./utils/isoWeekRange";
export * from "./types/trainingAnalytics";
export * from "./types/trainingRecommendations";
export * from "./types/sessionRecommendations";
export * from "./types/sessions";
// Training Sessions Types - exported separately to avoid conflicts with training.ts
export type {
    TrainingSession as PlanTrainingSession,
    TrainingSessionCreate as PlanTrainingSessionCreate,
    TrainingSessionUpdate as PlanTrainingSessionUpdate,
    TrainingSessionType,
    IntensityLevel,
    TrainingSessionStatus,
    SessionExercise,
    SessionExerciseCreate,
    TrainingSessionReplicateRequest,
    TrainingSessionReplicateResponse,
    ReplicatedSessionItem,
    SkippedConflictItem,
    ReplicateSkipReason,
} from "./types/trainingSessions";
export {
    SESSION_TYPE_LABELS,
    INTENSITY_LABELS,
    TRAINING_SESSION_STATUS_LABELS,
    isSessionDeletable,
} from "./types/trainingSessions";
export type { SessionDeletableInput } from "./types/trainingSessions";
export * from "./types/sessionProgramming";
export * from "./types/sessionContentContract";
export * from "./types/templateProgram";
export * from "./types/sessionLoad";
export type { SessionListItem, StandaloneSessionOut, StandaloneSessionCreate } from "./types/standaloneSessions";
export type { DayException, DayExceptionCreate } from "./types/dayExceptions";
export * from "./types/coherence";
export * from "./types/athleteWeeklySummary";
export * from "./types/dashboard";
export * from "./types/testing";
export * from "./types/reports";
export * from "./types/metrics";
export * from "./types/injuries";
// V2 Types (Fase 1: Preparación - no interfiere con legacy)
export * from "./types/metricsV2";
export * from "./types/navigation";
// Export scheduling types explicitly to avoid SessionType conflict with training.ts
export type {
    ScheduledSessionType,
    SessionStatus,
    SessionLocation,
    ScheduledSession,
    ScheduledSessionCreate,
    ScheduledSessionUpdate,
    ConflictCheckRequest,
    ConflictCheckResponse,
    ConflictCheckState,
    FormFieldErrors,
    AvailableSlotsRequest,
    AvailableSlot,
    AvailableSlotsResponse,
    ScheduleSessionFormData,
    ScheduledSessionsFilters,
} from "./types/scheduling";
export {
    SCHEDULED_SESSION_TYPE,
    SESSION_STATUS,
    SESSION_LOCATION,
} from "./types/scheduling";
export type {
    ChartView,
    ChartDataPoint,
    ChartMetrics,
    AdherenceChartData,
    IntensityScatterData,
    MonotonyWeekData,
    StrainWeekData,
} from "./types/charts";

// Enums explícitos de client (para uso directo en componentes)
export {
    GENDER_ENUM,
    TRAINING_GOAL_ENUM,
    EXPERIENCE_ENUM,
    WEEKLY_FREQUENCY_ENUM,
    SESSION_DURATION_ENUM,
    TRAINING_DAY_VALUES,
    TRAINING_DAY_LABELS,
    type Gender,
    type TrainingGoal,
    type Experience,
    type WeeklyFrequency,
    type SessionDuration,
    type TrainingDayValue,
} from "./types/client";

// Exercise Catalog types
export {
    // Reference Tables
    type MovementPattern,
    type MuscleGroup,
    type Equipment,
    type Tag,
    type Action,
    type Variant,
    // Mapping Tables
    type ExerciseMovementPattern,
    type ExerciseMuscle,
    type ExerciseEquipment,
    type ExerciseTag,
    // Variant Mappings
    type VariantMovementPattern,
    type VariantMuscle,
    type VariantEquipment,
    type VariantTag,
    type VariantJointAction,
    // Role Enums
    type MovementPatternRole,
    type MuscleRole,
    type EquipmentRole,
    // Query Params
    type CatalogQueryParams,
    type MappingQueryParams,
} from "./types/exercise";

// Enums explícitos de training (para uso directo en componentes)
export {
    TRAINING_PLAN_STATUS,
    TRAINING_PLAN_GOAL,
    type TrainingPlanStatus,
    type TrainingPlanGoal,
} from "./types/training";

// Config
export * from "./config/constants";

// Hooks
export * from "./hooks/useAuthForm";
export * from "./hooks/useAuth";
export * from "./hooks/useLogout";
export * from "./hooks/useRoleGuard";
export * from "./hooks/useRoleNavigation";
export * from "./hooks/useCompleteProfile";
export * from "./hooks/useSmartRouting";
export * from "./hooks/useTrainerProfile";
export * from "./hooks/usePublicNavigation";

// Hooks - Clients (ordenados alfabéticamente)
export * from "./hooks/clients/useClientDetail";
export * from "./hooks/clients/useClientFatigue";
export * from "./hooks/clients/useClientsListWithMetrics";
export * from "./hooks/clients/useFatigueAlerts";
export * from "./hooks/clients/useClientForm";
export * from "./hooks/clients/useClientInvite";
export * from "./hooks/clients/usePendingInvitationsForList";
export * from "./hooks/clients/useInvitationAccept";
export * from "./hooks/clients/useClientPreview";
export * from "./hooks/clients/useClientProgress";
export * from "./hooks/clients/useClientSetHistory";
export * from "./hooks/clients/useClientExecutedLoadTrend";
export * from "./hooks/clients/useClientExerciseLoadProfile";
export * from "./hooks/clients/useCreateClientExercisePerformanceRecord";
export * from "./hooks/clients/useClientStats";
export * from "./hooks/clients/useCreateClientProgress";
export * from "./hooks/clients/useUpdateClient";
export * from "./hooks/clients/useUpdateClientProgress";
export * from "./hooks/clients/useCoherence";
export * from "./hooks/athlete/useAthleteContext";
export * from "./hooks/athlete/useAthleteOnboarding";
export * from "./hooks/clients/useClientTests";
export * from "./hooks/clients/useTestingAiInsights";
export * from "./hooks/clients/useCreateTestResult";
export * from "./hooks/clients/useCreatePhysicalTest";
export * from "./hooks/clients/useCreateTestEvaluation";

// Hooks - Exercises
export * from "./hooks/exercises";

// Hooks - Training
export * from "./hooks/training";
export { useTrainingSessions } from "./hooks/training/useTrainingSessions";

// Hooks - Modals
export { useCompleteProfileModal } from './hooks/modals/useCompleteProfileModal';
export { useEmailVerificationModal } from './hooks/modals/useEmailVerificationModal';
export { useBillingInfoModal } from './hooks/modals/useBillingInfoModal';
export { useEmailVerificationGuard } from './hooks/modals/useEmailVerificationGuard';

// Services
export * from "./services/authService";

// Storage
export { initStorage, storage } from './storage/IStorage';
export type { IStorage } from './storage/IStorage';

// Utils
export * from "./utils/exerciseNames";
export * from "./utils/adminCatalog";
export * from "./utils/charts/chartParsers";

export * from "./utils/charts/chartAggregators";
export * from "./utils/validations";
export * from "./utils/calculations";
export * from "./utils/sessionProgramming";
export { getMutationErrorMessage, isCompleteProfileRequired } from "./utils/errorMessage";
export { formatCountNoun } from "./utils/formatCountNoun";
export {
    displaySessionTitle,
    formatCalendarDate,
    formatCalendarDateLong,
} from "./utils/formatCalendarDate";
export {
    classifyFocusedPlanFetchError,
    isTrainingPlanFetchNotFound,
    resolveClientPlanningView,
    type ClientPlanningViewKind,
    type ClientPlanningViewResolution,
    type FocusedPlanFetchErrorKind,
    type ResolveClientPlanningViewParams,
} from "./utils/clients/resolveClientPlanningView";
export * from "./utils/clientListMetricsPresentation";
export {
    getClientAvatarColor,
    getClientInitials,
    type ClientAvatarColor,
} from "./utils/clientAvatar";
export {
    getFatigueAlertContextualAction,
    labelFatigueAlertBody,
    labelFatigueAlertSeverity,
    labelFatigueAlertTitle,
    type FatigueAlertContextualAction,
} from "./utils/fatigueAlertActions";
export { parseQualities, qualitiesToDisplayString } from "./utils/qualityUtils";
export * from "./utils/exerciseUiBucket";
export {
    generateSyntheticWeeks,
    generateSyntheticProgramWeeks,
    mergeWeeklyStructureWeeks,
    getTrainingDatesInRange,
    type TrainingDateInfo,
} from "./utils/weeklyStructure";
export {
    weeksStructureEqual,
    weeklyStructureDraftsEqual,
    isWeeklyStructureDirty,
    classifyWeeksByTemplate,
    classifyWeeksWithBaseline,
    resolveStructureClassificationReference,
    resolveWeekStructureKindByOrdinal,
    isBlockWeekFinished,
    findTemplateWeek,
    propagateTemplateWeekEdit,
    type WeekStructureKind,
    type PropagateTemplateWeekEditOptions,
} from "./utils/weekStructureDiff";
export {
    businessDayYmdFromInstant,
    businessTodayYmd,
    weekSundayYmd,
    isWeekFinished,
} from "./utils/businessCalendar";
export {
    formatWeekSkippedReasonLabel,
    formatWeeksSkippedToast,
    formatSessionsSkippedPastMessage,
} from "./utils/blockReplicationPresentation";
export {
    getWeekdaysPresentInBlockRange,
    isWeekdayInBlockRange,
    blockWeekdayUnavailableReason,
    findStructureDaysOutsideBlockRange,
    weekdayLabelEs,
    isoDayOfWeekFromDateISO,
} from "./utils/blockPeriodWeekdaysInRange";
export {
    UI_BUCKET_ORDER,
    UI_BUCKET_LABELS,
    uiBucketToTailwindKey,
    uiBucketLabel,
    planningPatternOptions,
    type UiBucketTailwindKey,
} from "./utils/exerciseUiBucket";
export {
    buildPhaseReadinessChecklist,
    canPersistBlock,
    canActivatePhase,
    derivePhaseUxLabel,
    phaseReadinessFromBlock,
    type PhaseUxLabel,
    type PhaseReadinessInput,
    type PhaseReadinessChecklist,
} from "./utils/phaseReadiness";
export {
    addDaysToLocalISO,
    getMondayOfWeekLocal,
    getBlockCalendarWeekOrdinal,
    getBlockCalendarWeekCount,
    formatCalendarWeekRange,
} from "./utils/calendarWeekForBlock";
export {
    allGroupRoundSlotsAccountedFor,
    buildDefaultSlotLog,
    isSlotReadyToPersist,
    shouldSkipSlotOnGroupRoundSave,
} from "./utils/athlete/athleteRunGroupRoundPersist";
export {
    buildSessionReplicationWeekOptions,
    formatSessionBlockWeekLabel,
    getLocalTodayISO,
    getSessionBlockWeekOccupancy,
    partitionReplicationSkips,
    resolveReplicationSkipBucket,
    type SessionBlockWeekOccupancy,
    type SessionReplicationWeekOption,
    type SessionReplicationWeekInput,
    type ReplicationSkipPartition,
} from "./utils/sessionReplication";
export {
    resolveBlockRemovalVariant,
    formatPhaseNameWithStatus,
    type BlockRemovalVariant,
} from "./utils/blockLifecycle";
export { shouldReapplyPlannedLoadPrefill } from "./utils/sessionPlannedLoadPrefill";
export {
    getPhysicalQualityColor,
    resetFallbackCache,
    resolvePhysicalQualitySlug,
    type PhysicalQualityColor,
    type PhysicalQualityCatalogEntry,
} from "./utils/physicalQualityColors";
export { getTrainingBlockDisplayName } from "./utils/trainingBlockDisplay";
export {
  hasOverlap,
  isDateInRange,
  countPlannedDays,
  toLocalISO,
  parseISODateLocal,
  findBlockContainingDate,
  findNextFreeDate,
  getBlockOverlapHint,
  type DateRange,
} from "./utils/periodBlockOverlap";
export {
    isoLocalDateToTrainingDayValue,
    parseHabitualTrainingDaySet,
    resolveClientTrainingFrequency,
} from "./utils/clientTrainingDays";

export {
    computeRunSuggestion,
    resolvePrescribedRpe,
    mapRpeDelta,
    exposureToConfidence,
    roundToLoadStep,
} from "./utils/athlete/computeRunSuggestion";
export {
    shouldShowRunSuggestion,
    type AthleteRunSuggestion,
    type AthleteRunSuggestionContext,
    type AthleteRunSuggestionReference,
} from "./types/athleteRunSuggestion";

export {
    buildClientInboxItemsFromNotifications,
    buildInboxDeepLink,
    computeInboxBadge,
    countPendingTrainerResponses,
    feedbackNeedsUrgentAttention,
    formatInboxBadgeCount,
    getInboxItemBorderClass,
    notificationToInboxItem,
} from "./utils/trainer/trainerInboxUtils";

// Components
export * from "./components/SmartNavigation";

// Dashboard hooks
export * from "./hooks/dashboard";

// Hooks - Reports
export * from "./hooks/reports";

// Hooks - Scheduling
export * from "./hooks/scheduling";

// Hooks - Session Programming
export * from "./hooks/sessionProgramming";

// Session Programming - Vista agrupada de bloques (lógica pura)
export * from "./sessionProgramming/sessionBlockView";
export * from "./sessionProgramming/sessionBlockLinesToLoadDraft";
export * from "./sessionProgramming/mergeSessionStructureWithExecutionSummary";
export * from "./sessionProgramming/dropsetCollapse";
export * from "./sessionProgramming/parallelRoundCollapse";
export * from "./sessionProgramming/blockRounds";
export * from "./sessionProgramming/parallelConstructorHydration";
export * from "./sessionProgramming/amrapPlannedReps";
export * from "./sessionProgramming/loadInheritance";
export * from "./sessionProgramming/sessionBriefMath";
export * from "./sessionProgramming/constructorBlockInstance";
export * from "./sessionProgramming/constructorBlockInstanceCoherence";
export * from "./sessionProgramming/sessionPrescriptionLock";

// Hooks - Injuries
export * from "./hooks/injuries";

// Hooks - Metrics
export * from "./hooks/metrics";

// Offline — cola ejecución atleta (F1)
export * from "./offline";

// PWA — detección instalación atleta
export * from "./pwa";

// Mocks (temporal - mientras backend implementa endpoints)