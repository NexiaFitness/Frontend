/**
 * types.ts — Reexportaciones de @nexia/shared (types).
 * Contexto: barril por dominio; el punto de entrada público es index.ts.
 * Notas de mantenimiento: sin lógica; solo export *.
 * @author Frontend Team
 * @since 8.0.0
 */

// Tipos
export * from "../types/auth";
export * from "../types/client";
export * from "../types/invitation";
export * from "../types/athleteOnboarding";
export * from "../types/clientOnboarding";
export * from "../types/clientStats";
export * from "../types/trainer";
export {
    TRAINER_OCCUPATION_CATALOG_LABELS,
    TRAINER_SPECIALTY_CATALOG_LABELS,
    getTrainerOccupationLabel,
    getTrainerModalityLabel,
    getTrainerSpecialtyLabel,
    toTrainerCatalogOptions,
} from "../utils/trainerCatalogLabels";
export * from "../types/exercise";
export * from "../exercises";
export * from "../types/exerciseLoadType";
export * from "../types/account";
export * from "../types/progress";
export * from "../types/training";
export * from "../types/notification";
export * from "../training/trainingPlanEditor";
export * from "../training/activePeriodBlock";
export * from "../training/planAssignmentResolve";
export * from "../training/clientSessionsOnDate";
export * from "../training/sessionDayCoexistenceCopy";
export * from "../training/weeklyStructureSessionDrift";
export * from "../training/sessionPlanAlignmentAlert";
export * from "../training/trainingPlanLifecycle";
export * from "../training/volumeIntensityContext";
export * from "../training/sessionVolumeIntensityPrefill";
export * from "../training/volumeDisplay";
export * from "../training/templateSessionMuscles";
export * from "../training/weeklyVolumePanelModel";
export * from "../training/sessionDayGoals";
export * from "../training/weekPhrases";
export * from "../training/singleDayShareNotice";
export * from "../training/sessionOutcome";
export * from "../training/weeklyVolumePanelPresentation";
export * from "../training/templateProgramPresentation";
export * from "../clients/clientDisplayPresentation";
export {
    mondayOfIsoWeekContaining,
    formatWeekRangeLabelEs,
    sundayOfWeekFromMondayYmd,
} from "../utils/isoWeekRange";
export * from "../types/trainingAnalytics";
export * from "../types/trainingRecommendations";
export * from "../types/sessionRecommendations";
export * from "../types/sessions";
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
} from "../types/trainingSessions";
export {
    SESSION_TYPE_LABELS,
    INTENSITY_LABELS,
    isSessionDeletable,
} from "../types/trainingSessions";
export type { SessionDeletableInput } from "../types/trainingSessions";
export * from "../types/sessionProgramming";
export * from "../types/sessionContentContract";
export * from "../types/templateProgram";
export * from "../types/sessionLoad";
export type { SessionListItem, StandaloneSessionOut, StandaloneSessionCreate } from "../types/standaloneSessions";
export type { DayException, DayExceptionCreate } from "../types/dayExceptions";
export * from "../types/coherence";
export * from "../types/athleteWeeklySummary";
export * from "../types/dashboard";
export * from "../types/testing";
export * from "../types/reports";
export * from "../types/metrics";
export * from "../types/injuries";

// V2 Types (Fase 1: Preparación - no interfiere con legacy)
export * from "../types/metricsV2";
export * from "../types/navigation";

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
    AppointmentDraft,
    FormFieldErrors,
    AvailableSlotsRequest,
    AvailableSlot,
    AvailableSlotsResponse,
    ScheduleSessionFormData,
    ScheduledSessionsFilters,
} from "../types/scheduling";
export {
    SCHEDULED_SESSION_TYPE,
    SESSION_STATUS,
    SESSION_LOCATION,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    appointmentsOfMonth,
    isLiveAppointment,
    appointmentsOnDay,
    liveAppointmentCount,
} from "../types/scheduling";
export type {
    ChartView,
    ChartDataPoint,
    ChartMetrics,
    AdherenceChartData,
    IntensityScatterData,
    MonotonyWeekData,
    StrainWeekData,
} from "../types/charts";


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
} from "../types/client";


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
} from "../types/exercise";


// Enums explícitos de training (para uso directo en componentes)
export {
    TRAINING_PLAN_STATUS,
    TRAINING_PLAN_GOAL,
    type TrainingPlanStatus,
    type TrainingPlanGoal,
} from "../types/training";
