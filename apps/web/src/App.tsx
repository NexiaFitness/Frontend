/**
 * App principal
 *
 * Configura las rutas de React Router con:
 * - Layout público para homepage y páginas de autenticación
 * - Smart dashboard routing basado en rol del usuario autenticado
 * - Protección de rutas privadas con redirect automático
 * - Dashboard unificado vía DashboardShell (Fase 2b)
 * - Route-based code splitting con React.lazy (BUILD_WARNINGS_ANALYSIS.md Fase 2)
 *
 * @author Frontend Team
 * @since v1.0.0
 * @updated v5.0.0 - Fase 2b: todas las rutas dashboard anidadas bajo DashboardShell
 * @updated v5.x - Fase 2: code splitting por bloques funcionales
 * @updated v5.x - Rutas lazy con lazyWithRetry: recarga única ante chunks obsoletos tras un despliegue
 */

import React, { useEffect, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { lazyWithRetry } from "./lib/lazyWithRetry";

// Bloque 1: onboarding (lazy). Las públicas viven en routes/publicRoutes.
const AthleteOnboardingPage = lazyWithRetry(() => import("./pages/onboarding/AthleteOnboardingPage"));

// Bloque 2: Dashboards por rol (lazy). El índice del entrenador vive en TrainerOrCompanyHome.
const AdminDashboard = lazyWithRetry(() =>
  import("./pages/dashboard/admin/AdminDashboard").then((m) => ({ default: m.AdminDashboard }))
);
const AthleteDashboard = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteDashboard").then((m) => ({ default: m.AthleteDashboard }))
);
const AthletePlanPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthletePlanPage").then((m) => ({ default: m.AthletePlanPage }))
);
const AthleteAgendaPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteAgendaPage").then((m) => ({ default: m.AthleteAgendaPage }))
);
const SessionsRouteSwitcher = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/SessionsRouteSwitcher").then((m) => ({
    default: m.SessionsRouteSwitcher,
  }))
);
const AthleteSessionPreviewPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteSessionPreviewPage").then((m) => ({
    default: m.AthleteSessionPreviewPage,
  }))
);
const AthleteSessionRunPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteSessionRunPage").then((m) => ({
    default: m.AthleteSessionRunPage,
  }))
);
const AthleteSessionFeedbackPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteSessionFeedbackPage").then((m) => ({
    default: m.AthleteSessionFeedbackPage,
  }))
);
const AthleteFeedbackHistoryPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteFeedbackHistoryPage").then((m) => ({
    default: m.AthleteFeedbackHistoryPage,
  }))
);
const AthleteSessionSummaryPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteSessionSummaryPage").then((m) => ({
    default: m.AthleteSessionSummaryPage,
  }))
);
const AthleteProgressPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteProgressPage").then((m) => ({
    default: m.AthleteProgressPage,
  }))
);
const AthleteExerciseProgressPage = lazyWithRetry(() =>
  import("./pages/dashboard/athlete/AthleteExerciseProgressPage").then((m) => ({
    default: m.AthleteExerciseProgressPage,
  }))
);
const PwaPreviewPage = lazyWithRetry(() => import("./pages/dev/PwaPreviewPage"));

// Bloque 3: Módulos trainer (lazy)
const CompleteProfile = lazyWithRetry(() =>
  import("./pages/dashboard/trainer/CompleteProfile").then((m) => ({ default: m.CompleteProfile }))
);
const ClientInvitePage = lazyWithRetry(() =>
  import("./pages/clients/ClientInvitePage").then((m) => ({ default: m.ClientInvitePage }))
);
const TrainerClientsRoute = lazyWithRetry(() =>
  import("./pages/clients/TrainerClientsRoute").then((m) => ({ default: m.TrainerClientsRoute }))
);
const ClientDetail = lazyWithRetry(() =>
  import("./pages/clients/ClientDetail").then((m) => ({ default: m.ClientDetail }))
);
const ClientEdit = lazyWithRetry(() =>
  import("./pages/clients/ClientEdit").then((m) => ({ default: m.ClientEdit }))
);

const TrainingPlansPage = lazyWithRetry(() =>
  import("./pages/trainingPlans/TrainingPlansPage").then((m) => ({ default: m.TrainingPlansPage }))
);
const TrainingPlanDetail = lazyWithRetry(() =>
  import("./pages/trainingPlans/TrainingPlanDetail").then((m) => ({ default: m.TrainingPlanDetail }))
);
const TrainingPlanEdit = lazyWithRetry(() =>
  import("./pages/trainingPlans/TrainingPlanEdit").then((m) => ({ default: m.TrainingPlanEdit }))
);
const CreateTrainingPlan = lazyWithRetry(() =>
  import("./pages/trainingPlans/CreateTrainingPlan").then((m) => ({ default: m.CreateTrainingPlan }))
);
const CreateTrainingPlanTemplate = lazyWithRetry(() =>
  import("./pages/trainingPlans/CreateTrainingPlanTemplate").then((m) => ({ default: m.CreateTrainingPlanTemplate }))
);
const TrainingPlanTemplateDetail = lazyWithRetry(() =>
  import("./pages/trainingPlans/TrainingPlanTemplateDetail").then((m) => ({
    default: m.TrainingPlanTemplateDetail,
  }))
);
const TrainingPlanTemplateEditor = lazyWithRetry(() =>
  import("./pages/trainingPlans/TrainingPlanTemplateEditor").then((m) => ({
    default: m.TrainingPlanTemplateEditor,
  }))
);
const TemplateProgramWeeklyStructurePage = lazyWithRetry(() =>
  import("./pages/trainingPlans/TemplateProgramWeeklyStructurePage").then((m) => ({
    default: m.TemplateProgramWeeklyStructurePage,
  }))
);
const EditTemplateSessionPage = lazyWithRetry(() =>
  import("./pages/trainingPlans/EditTemplateSessionPage").then((m) => ({
    default: m.EditTemplateSessionPage,
  }))
);
const WeeklyStructurePage = lazyWithRetry(() =>
  import("./pages/trainingPlans/WeeklyStructurePage").then((m) => ({
    default: m.WeeklyStructurePage,
  }))
);
const ExerciseList = lazyWithRetry(() =>
  import("./pages/exercises").then((m) => ({ default: m.ExerciseList }))
);
const ExerciseDetail = lazyWithRetry(() =>
  import("./pages/exercises").then((m) => ({ default: m.ExerciseDetail }))
);
const AdminUsersListPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/users").then((m) => ({ default: m.AdminUsersListPage }))
);
const AdminUserDetailPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/users").then((m) => ({ default: m.AdminUserDetailPage }))
);
const AdminSupervisedClientPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/users").then((m) => ({
    default: m.AdminSupervisedClientPage,
  }))
);
const AdminAuditLogPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/operations").then((m) => ({ default: m.AdminAuditLogPage }))
);
const AdminOrganizationsListPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/organizations").then((m) => ({
    default: m.AdminOrganizationsListPage,
  }))
);
const AdminOrganizationsDetailPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/organizations").then((m) => ({
    default: m.AdminOrganizationsDetailPage,
  }))
);
const AdminTaxonomiesPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/taxonomies").then((m) => ({ default: m.AdminTaxonomiesPage }))
);
const AdminTaxonomiesRedirect = lazyWithRetry(() =>
  import("./pages/dashboard/admin/taxonomies").then((m) => ({
    default: m.AdminTaxonomiesRedirect,
  }))
);
const AdminPhysicalTestsPage = lazyWithRetry(() =>
  import("./pages/dashboard/admin/physical-tests").then((m) => ({
    default: m.AdminPhysicalTestsPage,
  }))
);
const GenerateReports = lazyWithRetry(() =>
  import("./pages/reports/GenerateReports").then((m) => ({ default: m.GenerateReports }))
);
const SchedulingPage = lazyWithRetry(() =>
  import("./pages/scheduling/SchedulingPage").then((m) => ({ default: m.SchedulingPage }))
);
const NewScheduledSessionPage = lazyWithRetry(() =>
  import("./pages/scheduling/NewScheduledSessionPage").then((m) => ({ default: m.NewScheduledSessionPage }))
);
const EditScheduledSessionPage = lazyWithRetry(() =>
  import("./pages/scheduling/EditScheduledSessionPage").then((m) => ({ default: m.EditScheduledSessionPage }))
);
const CreateSessionFromTemplate = lazyWithRetry(() =>
  import("./pages/sessionProgramming/CreateSessionFromTemplate").then((m) => ({ default: m.CreateSessionFromTemplate }))
);
const CreateSession = lazyWithRetry(() =>
  import("./pages/sessionProgramming/CreateSession").then((m) => ({ default: m.CreateSession }))
);
const EditSession = lazyWithRetry(() =>
  import("./pages/sessionProgramming/EditSessionRoute").then((m) => ({ default: m.EditSessionRoute }))
);
const CreateTemplate = lazyWithRetry(() =>
  import("./pages/sessionProgramming/CreateTemplate").then((m) => ({ default: m.CreateTemplate }))
);
const SessionDetail = lazyWithRetry(() =>
  import("./pages/sessionProgramming/SessionDetail").then((m) => ({ default: m.SessionDetail }))
);
const SessionReviewPage = lazyWithRetry(() =>
  import("./pages/sessionProgramming/SessionReviewPage").then((m) => ({ default: m.SessionReviewPage }))
);
const StandaloneSessionLegacyDetailPage = lazyWithRetry(() =>
  import("./pages/standaloneSessions/StandaloneSessionLegacyDetailPage").then((m) => ({
    default: m.StandaloneSessionLegacyDetailPage,
  }))
);
const StandaloneSessionLegacyEditPage = lazyWithRetry(() =>
  import("./pages/standaloneSessions/StandaloneSessionLegacyEditPage").then((m) => ({
    default: m.StandaloneSessionLegacyEditPage,
  }))
);
const CreateTestEvaluation = lazyWithRetry(() =>
  import("./pages/testing").then((m) => ({ default: m.CreateTestEvaluation }))
);
const LegacyCreateTestRedirect = lazyWithRetry(() =>
  import("./pages/testing").then((m) => ({ default: m.CreateTestResult }))
);

// Bloque 4: Account, NotFound (lazy)
const Account = lazyWithRetry(() => import("./pages/account/Account"));
const NotFound = lazyWithRetry(() =>
  import("./pages/NotFound").then((m) => ({ default: m.NotFound }))
);

// Layouts
import { DashboardShell } from "./components/dashboard/DashboardShell";
import { publicRoutes } from "./routes/publicRoutes";
import { creditsRoutes } from "./routes/creditsRoutes";
import { orgPortalRoutes } from "./routes/orgPortalRoutes";
import { TrainerOrCompanyHome } from "./components/organization/TrainerOrCompanyHome";
import { adminCatalogRoutes } from "./routes/adminCatalogRoutes";

// UI Components
import { ToastProvider } from "./components/ui/feedback";
import { AthleteMobileSuspenseFallback } from "./components/athlete/AthleteMobileSuspenseFallback";
import { ErrorBoundary } from "./components/errors/ErrorBoundary";
import { PwaUpdateBannerHost } from "./components/pwa/PwaUpdateBannerHost";
import { AppointmentLeavePromptHost } from "./components/scheduling/AppointmentLeavePromptHost";

/** QA OBS routes: dynamic import stripped from production bundles (import.meta.env.DEV). */
const DevObs5xxProbePage = import.meta.env.DEV
  ? lazyWithRetry(() =>
      import("./pages/dev/DevObsQaPage").then((m) => ({ default: m.DevObs5xxProbePage }))
    )
  : null;
const DevReactBoundaryProbePage = import.meta.env.DEV
  ? lazyWithRetry(() =>
      import("./pages/dev/DevObsQaPage").then((m) => ({ default: m.DevReactBoundaryProbePage }))
    )
  : null;

// Protección de rutas
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AthleteOnboardingGate } from "./components/auth/AthleteOnboardingGate";
import { RoleProtectedRoute } from "./components/auth/RoleProtectedRoute";

// Tipado de store
import type { RootState, AppDispatch } from "@nexia/shared/store";
import { USER_ROLES } from "@nexia/shared/utils/roles";
import { hydrateAuth } from "@nexia/shared/store/authSlice";

/**
 * DashboardRouter - Router inteligente basado en roles para index /dashboard
 */
const DashboardRouter: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  switch (user?.role) {
    case "admin":
      return <AdminDashboard />;
    case "trainer":
      return <TrainerOrCompanyHome />;
    case "athlete":
      return <AthleteDashboard />;
    default:
      console.error(`Unknown user role: ${user?.role}`);
      return <Navigate to="/auth/login" replace />;
  }
};

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isLoading, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!isLoading) {
      // eslint-disable-next-line no-console
      console.info("[App] Auth state:", {
        isAuthenticated,
        user: user?.email || "none",
        role: user?.role || "none",
        verified: user?.is_verified ?? false,
      });
    }
  }, [isAuthenticated, isLoading, user]);

  return (
    <ToastProvider>
      <ErrorBoundary>
        <PwaUpdateBannerHost />
        <AppointmentLeavePromptHost />
        <Suspense fallback={<AthleteMobileSuspenseFallback />}>
          <Routes>
            {publicRoutes(isAuthenticated)}
            {creditsRoutes()}

        <Route
          path="/onboarding/athlete"
          element={
            <ProtectedRoute>
              <AthleteOnboardingGate>
                <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                  <AthleteOnboardingPage />
                </RoleProtectedRoute>
              </AthleteOnboardingGate>
            </ProtectedRoute>
          }
        />

        {/* Dashboard: todas las rutas anidadas bajo DashboardShell (Fase 2b) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AthleteOnboardingGate>
                <DashboardShell />
              </AthleteOnboardingGate>
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardRouter />} />
          {orgPortalRoutes()}

          {/* Training Plans - rutas específicas primero */}
          <Route
            path="training-plans/templates/create"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <CreateTrainingPlanTemplate />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/templates/:templateId/blocks/:blockId/weekly-structure"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TemplateProgramWeeklyStructurePage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/templates/:templateId/sessions/:sessionId/edit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <EditTemplateSessionPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/templates/:id/edit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TrainingPlanTemplateEditor />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/templates/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TrainingPlanTemplateDetail />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/create"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <CreateTrainingPlan />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/:id/edit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TrainingPlanEdit />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TrainingPlanDetail />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans/:planId/period-blocks/:blockId/weekly-structure"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <WeeklyStructurePage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="training-plans"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TrainingPlansPage />
              </RoleProtectedRoute>
            }
          />

          {/* Exercises — trainer solo lectura (escritura Admin: /admin/catalog) */}
          <Route
            path="exercises/create"
            element={<Navigate to="/dashboard/exercises" replace />}
          />
          <Route
            path="exercises/:id/edit"
            element={<Navigate to="/dashboard/exercises" replace />}
          />
          <Route
            path="exercises/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <ExerciseDetail />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="exercises"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <ExerciseList />
              </RoleProtectedRoute>
            }
          />

          {/* Admin dashboard — URL canónica /dashboard/admin (botones «volver» y bookmarks) */}
          <Route
            path="admin"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminDashboard />
              </RoleProtectedRoute>
            }
          />

          {/* Admin usuarios y auditoría (U2 + SUP) */}
          <Route
            path="admin/users/:userId/clients/:clientId"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminSupervisedClientPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/users/:userId"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminUserDetailPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/users"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminUsersListPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/operations/audit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminAuditLogPage />
              </RoleProtectedRoute>
            }
          />

          {/* Admin organizaciones (G1, solo lectura) */}
          <Route
            path="admin/organizations/:orgId"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminOrganizationsDetailPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/organizations"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminOrganizationsListPage />
              </RoleProtectedRoute>
            }
          />

          {/* Admin taxonomías + tests físicos (T2) */}
          <Route
            path="admin/taxonomies"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminTaxonomiesRedirect />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/taxonomies/:kind"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminTaxonomiesPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/physical-tests"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminPhysicalTestsPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="admin/physical-tests/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <AdminPhysicalTestsPage />
              </RoleProtectedRoute>
            }
          />

          {adminCatalogRoutes()}

          {/* Clients */}
          <Route
            path="clients/:id/edit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <ClientEdit />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="clients/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <ClientDetail />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="clients/invite"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <ClientInvitePage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="clients/onboarding"
            element={<Navigate to="/dashboard/clients/invite" replace />}
          />
          <Route
            path="clients"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <TrainerClientsRoute />
              </RoleProtectedRoute>
            }
          />

          {/* Complete Profile */}
          <Route
            path="trainer/complete-profile"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <CompleteProfile />
              </RoleProtectedRoute>
            }
          />

          {/* Reports & Scheduling */}
          <Route
            path="reports/generate"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <GenerateReports />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="scheduling"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <SchedulingPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="scheduling/new"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <NewScheduledSessionPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="scheduling/:id/edit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER]} redirectTo="/dashboard">
                <EditScheduledSessionPage />
              </RoleProtectedRoute>
            }
          />

          {import.meta.env.DEV && DevObs5xxProbePage && DevReactBoundaryProbePage ? (
            <>
              <Route
                path="__dev/obs-5xx"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<AthleteMobileSuspenseFallback />}>
                      <DevObs5xxProbePage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="__dev/react-boundary"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<AthleteMobileSuspenseFallback />}>
                      <DevReactBoundaryProbePage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
            </>
          ) : null}

          {/* Athlete portal */}
          <Route
            path="my-plan"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthletePlanPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="agenda"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <Suspense fallback={<AthleteMobileSuspenseFallback />}>
                  <AthleteAgendaPage />
                </Suspense>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="feedback"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteFeedbackHistoryPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="progress/exercise/:exerciseId"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteExerciseProgressPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="progress"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteProgressPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="sessions/:id/summary"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteSessionSummaryPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="sessions/:id/feedback"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteSessionFeedbackPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="sessions/:id/run"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteSessionRunPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="sessions/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.ATHLETE]} redirectTo="/dashboard">
                <AthleteSessionPreviewPage />
              </RoleProtectedRoute>
            }
          />
          <Route path="sessions" element={<SessionsRouteSwitcher />} />

          {/* Sessions list (trainer/admin via switcher; athlete uses AthleteSessionsPage) */}

          {/* Session Programming */}
          <Route
            path="session-programming/create-from-template/:templateId"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <CreateSessionFromTemplate />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="session-programming/create-session"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <Suspense fallback={<AthleteMobileSuspenseFallback />}>
                  <CreateSession />
                </Suspense>
              </RoleProtectedRoute>
            }
          />
          <Route
            path="session-programming/edit-session/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <EditSession />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="session-programming/sessions/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <SessionDetail />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="session-programming/sessions/:id/review"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <SessionReviewPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="standalone-sessions/:id"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <StandaloneSessionLegacyDetailPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="standalone-sessions/:id/edit"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <StandaloneSessionLegacyEditPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="session-programming/create-template"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <CreateTemplate />
              </RoleProtectedRoute>
            }
          />

          {/* Evaluaciones físicas */}
          <Route
            path="testing/register-evaluation"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <CreateTestEvaluation />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="testing/create-test"
            element={
              <RoleProtectedRoute allowedRoles={[USER_ROLES.TRAINER, USER_ROLES.ADMIN]} redirectTo="/dashboard">
                <LegacyCreateTestRedirect />
              </RoleProtectedRoute>
            }
          />

          {/* Account - todos los roles */}
          <Route path="account" element={<Account />} />
        </Route>

        {import.meta.env.DEV ? (
          <Route path="/dev/pwa-preview" element={<PwaPreviewPage />} />
        ) : null}

        <Route path="*" element={<NotFound />} />
      </Routes>
        </Suspense>
      </ErrorBoundary>
    </ToastProvider>
  );
}

export default App;
