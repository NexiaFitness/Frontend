/**
 * hooks.ts — Reexportaciones de @nexia/shared (hooks).
 * Contexto: barril por dominio; el punto de entrada público es index.ts.
 * Notas de mantenimiento: sin lógica; solo export *.
 * @author Frontend Team
 * @since 8.0.0
 */

// Hooks
export * from "../hooks/useAuthForm";
export * from "../hooks/useAuth";
export * from "../hooks/useLogout";
export * from "../hooks/useRoleGuard";
export * from "../hooks/useRoleNavigation";
export * from "../hooks/useCompleteProfile";
export * from "../hooks/useSmartRouting";
export * from "../hooks/useTrainerProfile";
export * from "../hooks/usePublicNavigation";


// Hooks - Clients (ordenados alfabéticamente)
export * from "../hooks/clients/useClientDetail";
export * from "../hooks/clients/useClientFatigue";
export * from "../hooks/clients/useClientsListWithMetrics";
export * from "../hooks/clients/useFatigueAlerts";
export * from "../hooks/clients/useClientForm";
export * from "../hooks/clients/useClientInvite";
export * from "../hooks/clients/usePendingInvitationsForList";
export * from "../hooks/clients/useInvitationAccept";
export * from "../hooks/clients/useClientPreview";
export * from "../hooks/clients/useClientProgress";
export * from "../hooks/clients/useClientSetHistory";
export * from "../hooks/clients/useClientExecutedLoadTrend";
export * from "../hooks/clients/useClientExerciseLoadProfile";
export * from "../hooks/clients/useCreateClientExercisePerformanceRecord";
export * from "../hooks/clients/useClientStats";
export * from "../hooks/clients/useCreateClientProgress";
export * from "../hooks/clients/useUpdateClient";
export * from "../hooks/clients/useUpdateClientProgress";
export * from "../hooks/clients/useCoherence";
export * from "../hooks/athlete/useAthleteContext";
export * from "../hooks/athlete/useAthleteOnboarding";
export * from "../hooks/clients/useClientTests";
export * from "../hooks/clients/useTestingAiInsights";
export * from "../hooks/clients/useCreateTestResult";
export * from "../hooks/clients/useCreatePhysicalTest";
export * from "../hooks/clients/useCreateTestEvaluation";
export * from "../hooks/clients/useCreateStrengthRmResult";



// Hooks - Exercises
export * from "../hooks/exercises";


// Hooks - Training
export * from "../hooks/training";
export { useTrainingSessions } from "../hooks/training/useTrainingSessions";


// Hooks - Modals
export { useCompleteProfileModal } from '../hooks/modals/useCompleteProfileModal';
export { useEmailVerificationModal } from '../hooks/modals/useEmailVerificationModal';
export { useBillingInfoModal } from '../hooks/modals/useBillingInfoModal';
export { useEmailVerificationGuard } from '../hooks/modals/useEmailVerificationGuard';


// Hooks - Reports
export * from "../hooks/reports";


// Hooks - Scheduling
export * from "../hooks/scheduling";


// Hooks - Session Programming
export * from "../hooks/sessionProgramming";


// Hooks - Injuries
export * from "../hooks/injuries";


// Hooks - Metrics
export * from "../hooks/metrics";
