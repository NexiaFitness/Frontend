/**
 * utils.ts — Reexportaciones de @nexia/shared (utils).
 * Contexto: barril por dominio; el punto de entrada público es index.ts.
 * Notas de mantenimiento: sin lógica; solo export *.
 * @author Frontend Team
 * @since 8.0.0
 */

// Utils
export * from "../utils/exerciseNames";
export * from "../utils/adminCatalog";
export * from "../utils/charts/chartParsers";

export {
    aggregateDataByWeek,
    aggregateDataByMonth,
    aggregateDataByYear,
    fillMissingDates,
} from "../utils/charts/chartAggregators";
export * from "../utils/validations";
export * from "../utils/calculations";
export * from "../utils/sessionProgramming";
export { getMutationErrorMessage, isCompleteProfileRequired } from "../utils/errorMessage";
export { formatCountNoun } from "../utils/formatCountNoun";
export { joinEs } from "../utils/text/joinEs";
export {
    displaySessionTitle,
    formatCalendarDate,
    formatCalendarDateLong,
} from "../utils/formatCalendarDate";
export {
    classifyFocusedPlanFetchError,
    isTrainingPlanFetchNotFound,
    resolveClientPlanningView,
    type ClientPlanningViewKind,
    type ClientPlanningViewResolution,
    type FocusedPlanFetchErrorKind,
    type ResolveClientPlanningViewParams,
} from "../utils/clients/resolveClientPlanningView";
export * from "../utils/clientListMetricsPresentation";
export {
    getClientAvatarColor,
    getClientInitials,
    type ClientAvatarColor,
} from "../utils/clientAvatar";
export {
    getFatigueAlertContextualAction,
    labelFatigueAlertBody,
    labelFatigueAlertSeverity,
    labelFatigueAlertTitle,
    type FatigueAlertContextualAction,
} from "../utils/fatigueAlertActions";
export { parseQualities, qualitiesToDisplayString } from "../utils/qualityUtils";
export * from "../utils/exerciseUiBucket";
export {
    generateSyntheticWeeks,
    generateSyntheticProgramWeeks,
    mergeWeeklyStructureWeeks,
    getTrainingDatesInRange,
    type TrainingDateInfo,
} from "../utils/weeklyStructure";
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
} from "../utils/weekStructureDiff";
export {
    businessDayYmdFromInstant,
    businessTodayYmd,
    weekSundayYmd,
    isWeekFinished,
} from "../utils/businessCalendar";
export {
    formatWeekSkippedReasonLabel,
    formatWeeksSkippedToast,
    formatSessionsSkippedPastMessage,
} from "../utils/blockReplicationPresentation";
export {
    getWeekdaysPresentInBlockRange,
    isWeekdayInBlockRange,
    blockWeekdayUnavailableReason,
    findStructureDaysOutsideBlockRange,
    weekdayLabelEs,
    isoDayOfWeekFromDateISO,
} from "../utils/blockPeriodWeekdaysInRange";
export {
    UI_BUCKET_ORDER,
    UI_BUCKET_LABELS,
    uiBucketToTailwindKey,
    uiBucketLabel,
    planningPatternOptions,
    type UiBucketTailwindKey,
} from "../utils/exerciseUiBucket";
export {
    buildPhaseReadinessChecklist,
    canPersistBlock,
    canActivatePhase,
    derivePhaseUxLabel,
    phaseReadinessFromBlock,
    type PhaseUxLabel,
    type PhaseReadinessInput,
    type PhaseReadinessChecklist,
} from "../utils/phaseReadiness";
export {
    addDaysToLocalISO,
    getMondayOfWeekLocal,
    getBlockCalendarWeekOrdinal,
    getBlockCalendarWeekCount,
    formatCalendarWeekRange,
} from "../utils/calendarWeekForBlock";
export {
    allGroupRoundSlotsAccountedFor,
    buildDefaultSlotLog,
    isSlotReadyToPersist,
    shouldSkipSlotOnGroupRoundSave,
} from "../utils/athlete/athleteRunGroupRoundPersist";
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
} from "../utils/sessionReplication";
export {
    resolveBlockRemovalVariant,
    formatPhaseNameWithStatus,
    type BlockRemovalVariant,
} from "../utils/blockLifecycle";
export {
    shouldReapplyPlannedLoadPrefill,
    shouldRestoreSavedPlannedLoad,
} from "../utils/sessionPlannedLoadPrefill";
export {
    getPhysicalQualityColor,
    resolvePhysicalQualitySlug,
    type PhysicalQualityCatalogEntry,
} from "../utils/physicalQualityColors";
export { getTrainingBlockDisplayName } from "../utils/trainingBlockDisplay";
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
} from "../utils/periodBlockOverlap";
export { localMonthRange, type LocalMonthRange } from "../utils/localMonthRange";
export {
    isoLocalDateToTrainingDayValue,
    parseHabitualTrainingDaySet,
    resolveClientTrainingFrequency,
} from "../utils/clientTrainingDays";
export {
    canonicalPhysicalTestUnit,
    PHYSICAL_TEST_UNIT_OPTIONS,
} from "../utils/physicalTests/physicalTestUnits";

export {
    computeRunSuggestion,
    resolvePrescribedRpe,
    mapRpeDelta,
    exposureToConfidence,
    roundToLoadStep,
} from "../utils/athlete/computeRunSuggestion";
export {
    shouldShowRunSuggestion,
    type AthleteRunSuggestion,
    type AthleteRunSuggestionContext,
    type AthleteRunSuggestionReference,
} from "../types/athleteRunSuggestion";

export {
    mergeTrainerTodayItems,
    type TrainerTodayAppointmentItem,
    type TrainerTodayItem,
    type TrainerTodayTrainingItem,
} from "../utils/trainerTodayItems";
export {
    buildTrainerTodayTimeline,
    formatMinutesUntil,
    minutesOfDay,
    type TrainerTodayEntry,
    type TrainerTodayPhase,
    type TrainerTodayTimeline,
} from "../utils/trainerTodayTimeline";
export {
    appointmentStartsAt,
    findUpcomingAppointment,
} from "../utils/scheduling/upcomingAppointment";
export { sortFatigueAlerts } from "../utils/sortFatigueAlerts";
export {
    buildClientInboxItemsFromNotifications,
    buildInboxDeepLink,
    computeInboxBadge,
    countPendingTrainerResponses,
    feedbackNeedsUrgentAttention,
    formatInboxBadgeCount,
    getInboxItemBorderClass,
    notificationToInboxItem,
} from "../utils/trainer/trainerInboxUtils";
