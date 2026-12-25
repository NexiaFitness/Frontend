/**
 * ClientDetail.tsx — Página de detalle del cliente
 *
 * Contexto:
 * - Vista completa del cliente con 7 tabs.
 * - Tabs: Resumen, Sesiones, Coherencia Diaria, Tests, Progreso, Planificación, Lesiones.
 * - Layout: Header + TabsBar (segmentado premium) + Content.
 *
 * Navegación de planes:
 * - "Ver plan" desde cualquier tab navega a ?tab=planning&plan=:id (detalle inline).
 * - "Crear plan" navega a /training-plans/create?clientId=:id; al crear vuelve aquí.
 * - El detalle operativo del plan (periodización, ejecución, hitos) vive en ClientPlanningTab.
 * - /dashboard/training-plans/:id redirige aquí (ver CONSOLIDACION_VISTA_PLAN_EN_CLIENTE.md).
 *
 * @author Frontend Team
 * @since v3.1.0
 * @updated v6.2.0 - Tab unificado "Sesiones".
 * @updated 2026-03-31 - Eliminado PlanDetailDrawer; detalle de plan inline en tab Planificación.
 * Supera 400 líneas: orquesta las 7 pestañas, Volver y los modales de planificar.
 */

import React, { Suspense, lazy, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useTabNavigation } from "@/hooks/useTabNavigation";
import { useClientQuickNote } from "@/hooks/clients/useClientQuickNote";
import { useClientFileQuickNoteUi } from "@/hooks/clients/useClientFileQuickNoteUi";
import { useSkipCurrentTrainerProfile } from "@/hooks/useSkipCurrentTrainerProfile";
import { useDashboardScreenBack } from "@/hooks/useDashboardScreenBack";
import { useUnsavedLeaveGuard } from "@/hooks/useUnsavedLeaveGuard";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import { useClientServiceStatus } from "@/hooks/clients/useClientServiceStatus";
import { Alert } from "@/components/ui/feedback/Alert";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { ResourceQueryState } from "@/components/ui/feedback/ResourceQueryState";
import { extractHttpStatus } from "@/components/ui/feedback/resourceQueryStateContract";
import { ClientWrongContextState } from "@/components/clients/ClientWrongContextState";
import { useClientDetail } from "@nexia/shared/hooks/clients/useClientDetail";
import { TabsBar } from "@/components/ui/tabs";
// Tabs components - estáticos (carga inmediata)
import {
    LEFT_RECORD_BANNER_BODY,
    LEFT_RECORD_TITLE,
} from "@/components/clients/clientLeavePresentation";
import { ClientServiceZone } from "@/components/clients/ClientServiceZone";
import { ClientHeader } from "@/components/clients/detail/ClientHeader";
import {
    CLIENT_FILE_PAGE,
    CLIENT_FILE_PAGE_FOCUS,
    CLIENT_FILE_TAB_PANEL,
    CLIENT_HEADER_TABS_STICKY,
} from "@/components/clients/detail/clientHeaderPresentation";
import { ClientOverviewTab } from "@/components/clients/detail/ClientOverviewTab";
import { ClientDailyCoherenceTab } from "@/components/clients/detail/ClientDailyCoherenceTab";
import { ClientTestingTab } from "@/components/clients/detail/ClientTestingTab";
import { ClientSessionsTab } from "@/components/clients/detail/ClientSessionsTab";
import { ClientInjuriesTab } from "@/components/clients/detail/ClientInjuriesTab/ClientInjuriesTab";
import { ClientPlanningTab } from "@/components/clients/detail/ClientPlanningTab";
import { applyBlockAuthorParams, isBlockAuthoringActive, parseBlockAuthorParams } from "@/utils/blockAuthoringUrl";
import { ClientViewScopeContext } from "@/components/clients/detail/clientViewScope";
import { SelectTemplateModal } from "@/components/clients/detail/modals/SelectTemplateModal";
import { PlanificarClientChoiceModal } from "@/components/clients/detail/modals/PlanificarClientChoiceModal";
import { AssignTemplateModal } from "@/components/trainingPlans/AssignTemplateModal";

// Lazy loading para tabs pesados que usan Recharts (carga bajo demanda)
const ClientProgressTab = lazy(() => 
    import("@/components/clients/detail/ClientProgressTab").then(module => ({
        default: module.ClientProgressTab
    }))
);

type TabId = "overview" | "sessions" | "daily-coherence" | "testing" | "progress" | "planning" | "injuries";

interface Tab {
    id: TabId;
    label: string;
    disabled?: boolean;
}

const TABS: Tab[] = [
    { id: "overview", label: "Resumen" },
    { id: "sessions", label: "Sesiones" },
    { id: "daily-coherence", label: "Coherencia Diaria" },
    { id: "testing", label: "Tests" },
    { id: "progress", label: "Progreso" },
    { id: "planning", label: "Planificación" },
    { id: "injuries", label: "Lesiones" },
];

export const ClientDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();

    // Tab navigation con query parameters
    const { activeTab, setActiveTab } = useTabNavigation<TabId>({
        validTabs: TABS.map((t) => t.id),
        defaultTab: "overview",
        tabAliases: {
            planificacion: "planning",
            sesiones: "sessions",
            resumen: "overview",
            progreso: "progress",
            lesiones: "injuries",
            charts: "planning",
            analytics: "planning",
            milestones: "planning",
            hitos: "planning",
        },
        replaceHistory: true,
    });

    // S03: si la URL trae tab legacy, abrir "sessions" (enlaces antiguos)
    const [searchParams, setSearchParams] = useSearchParams();

    const planningFocusPlanId = React.useMemo(() => {
        const raw = searchParams.get("plan");
        if (raw == null || raw === "") return null;
        const n = parseInt(raw, 10);
        return Number.isFinite(n) && n > 0 ? n : null;
    }, [searchParams]);

    const isPlanningBlockAuthorFocus =
        activeTab === "planning" &&
        isBlockAuthoringActive(parseBlockAuthorParams(searchParams));
    const hideClientTabsBar = isPlanningBlockAuthorFocus;
    const hideClientHeader = isPlanningBlockAuthorFocus;
    React.useEffect(() => {
        const tab = searchParams.get("tab");
        if (tab === "workouts" || tab === "session-programming") {
            setActiveTab("sessions");
        }
    }, [searchParams, setActiveTab]);

    // Navega al tab Planificación con el plan seleccionado abierto inline
    const handleViewPlan = useCallback((planId: number) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("tab", "planning");
            next.set("plan", String(planId));
            next.delete("planTab");
            return next;
        }, { replace: true, state: location.state });
    }, [location.state, setSearchParams]);

    const clientId = parseInt(id || "0", 10);
    const skipTrainerProfile = useSkipCurrentTrainerProfile();
    const serviceStatus = useClientServiceStatus(clientId);
    const clientIsLeft = serviceStatus === "left";
    const recordScope = React.useMemo(
        () => ({ readOnly: clientIsLeft }),
        [clientIsLeft],
    );

    React.useEffect(() => {
        if (!clientIsLeft) return;
        if (!isBlockAuthoringActive(parseBlockAuthorParams(searchParams))) return;
            setSearchParams(
            (prev) => applyBlockAuthorParams(prev, { mode: null }),
            { replace: true, state: location.state },
        );
    }, [clientIsLeft, location.state, searchParams, setSearchParams]);

    // Cargar todos los datos del cliente
    const {
        client,
        trainingPlans,
        isLoadingPlans,
        isLoading,
        hasError,
        clientError,
        refetchAll,
    } = useClientDetail({
        clientId,
        includeProgress: true,
        includePlans: true,
        includeSessions: true,
    });

    const { saveQuickNote, isSavingQuickNote } = useClientQuickNote(client, clientId);
    const quickNoteUi = useClientFileQuickNoteUi();

    const isLg = useIsLgViewport();
    const goBack = useDashboardScreenBack("/dashboard/clients");
    const leaveGuard = useUnsavedLeaveGuard(quickNoteUi.dirty);

    const [planificarChoiceOpen, setPlanificarChoiceOpen] = useState(false);
    const [selectTemplateModalOpen, setSelectTemplateModalOpen] = useState(false);
    const [assignTemplateModalOpen, setAssignTemplateModalOpen] = useState(false);
    const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
    const [selectedTemplateName, setSelectedTemplateName] = useState<string>("");

    const handlePlanificar = useCallback(() => {
        setPlanificarChoiceOpen(true);
    }, []);

    const handleOpenUseTemplate = useCallback(() => {
        setSelectTemplateModalOpen(true);
    }, []);

    const handleCreateCustomPlan = useCallback(() => {
        navigate(`/dashboard/training-plans/create?clientId=${clientId}`, {
            state: { from: location.pathname },
        });
    }, [navigate, clientId, location.pathname]);

    const handleTemplateSelected = useCallback((templateId: number, templateName: string) => {
        setSelectedTemplateId(templateId);
        setSelectedTemplateName(templateName);
        setSelectTemplateModalOpen(false);
        setAssignTemplateModalOpen(true);
    }, []);

    const handleAssignTemplateSuccess = useCallback(() => {
        setAssignTemplateModalOpen(false);
        setSelectedTemplateId(null);
        setSelectedTemplateName("");
        refetchAll();
        setActiveTab("planning");
    }, [refetchAll, setActiveTab]);

    const handleClientUnlinked = useCallback(() => {
        navigate("/dashboard/clients", { replace: true });
    }, [navigate]);

    const clientName = client ? `${client.nombre} ${client.apellidos}` : undefined;

    // Breadcrumbs jerárquicos
    const breadcrumbItems = [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Clientes", path: "/dashboard/clients" },
        { 
            label: client ? `${client.nombre} ${client.apellidos}` : "Detalle de Cliente", 
            active: true 
        },
    ];

    // Validación de ID
    if (!id || isNaN(clientId)) {
        return (
            <div className="space-y-8">
                <Alert variant="error">ID de cliente inválido</Alert>
            </div>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-16">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    // Error state — pantalla completa (404 / 403 / fallo de carga)
    if (hasError || !client) {
        const status = extractHttpStatus(clientError);
        if (status === 403) {
            return (
                <ClientWrongContextState
                    clientId={clientId}
                    fallbackPath="/dashboard/clients"
                />
            );
        }
        return (
            <ResourceQueryState
                error={clientError ?? { status: 404 }}
                resource="client"
                onRetry={refetchAll}
                fallbackPath="/dashboard/clients"
            />
        );
    }

    // Render tab content (6 tabs tras S03)
    const renderTabContent = () => {
        switch (activeTab) {
            case "overview":
                return (
                    <ClientOverviewTab
                        client={client}
                        clientId={clientId}
                        trainingPlans={trainingPlans ?? []}
                        isLoadingPlans={isLoadingPlans}
                        serviceStatus={serviceStatus}
                        onSaveQuickNote={clientIsLeft ? undefined : saveQuickNote}
                        isSavingQuickNote={isSavingQuickNote}
                        quickNoteOpen={quickNoteUi.open}
                        quickNoteDraft={quickNoteUi.draft}
                        onQuickNoteDraftChange={quickNoteUi.setDraft}
                        onToggleQuickNote={quickNoteUi.toggle}
                        onCloseQuickNote={quickNoteUi.close}
                        onPlanificar={
                            clientIsLeft || skipTrainerProfile ? undefined : handlePlanificar
                        }
                        onViewPlan={handleViewPlan}
                    />
                );
            case "sessions":
                return <ClientSessionsTab clientId={clientId} readOnly={clientIsLeft} />;
            case "daily-coherence":
                return <ClientDailyCoherenceTab clientId={clientId} />;
            case "testing":
                return <ClientTestingTab clientId={clientId} />;
            case "progress":
                return (
                    <Suspense fallback={<LoadingSpinner size="lg" />}>
                        <ClientProgressTab
                            clientId={clientId}
                            client={client}
                        />
                    </Suspense>
                );
            case "planning":
                return (
                    <ClientPlanningTab
                        clientId={clientId}
                        trainingPlans={trainingPlans ?? []}
                        isLoadingPlans={isLoadingPlans}
                        focusPlanId={planningFocusPlanId}
                        onPlanificar={
                            clientIsLeft || skipTrainerProfile ? undefined : handlePlanificar
                        }
                    />
                );
            case "injuries":
                return <ClientInjuriesTab clientId={clientId} />;
            default:
                return null;
        }
    };

    return (
        <ClientViewScopeContext.Provider value={recordScope}>
        <div className={hideClientHeader ? CLIENT_FILE_PAGE_FOCUS : CLIENT_FILE_PAGE}>
            {!hideClientHeader ? (
                <ClientHeader
                    client={client}
                    clientId={clientId}
                    serviceStatus={serviceStatus}
                    onEditProfile={
                        clientIsLeft
                            ? undefined
                            : () =>
                                  navigate(`/dashboard/clients/${clientId}/edit`, {
                                      state: returnToStateFromView(location),
                                  })
                    }
                    breadcrumbItems={breadcrumbItems}
                    onSaveQuickNote={clientIsLeft ? undefined : saveQuickNote}
                    isSavingQuickNote={isSavingQuickNote}
                    onBack={goBack}
                    quickNoteOpen={quickNoteUi.open}
                    quickNoteDraft={quickNoteUi.draft}
                    onQuickNoteDraftChange={quickNoteUi.setDraft}
                    onToggleQuickNote={quickNoteUi.toggle}
                    onCloseQuickNote={quickNoteUi.close}
                />
            ) : null}

            {clientIsLeft ? (
                <Alert
                    variant="warning"
                    title={LEFT_RECORD_TITLE}
                    description={LEFT_RECORD_BANNER_BODY}
                    data-testid="client-left-record-banner"
                />
            ) : null}

            {/* Tabs — barra de pestañas según spec (TabsBar reutilizable) */}
            {!hideClientTabsBar && (
            <div className={CLIENT_HEADER_TABS_STICKY}>
            <TabsBar
                items={TABS.map((tab) =>
                    tab.id === "daily-coherence" && !isLg
                        ? { ...tab, label: "Coherencia" }
                        : tab,
                )}
                value={activeTab}
                onChange={(id) => setActiveTab(id as TabId)}
                ariaLabel="Tabs del cliente"
            />
            </div>
            )}

            {/* Tab Content — el aire inferior vive en CLIENT_FILE_PAGE, también bajo la zona de peligro */}
            <div className={!hideClientHeader ? CLIENT_FILE_TAB_PANEL : undefined}>
                {renderTabContent()}
            </div>

            {!skipTrainerProfile && client && (isLg || activeTab === "overview") ? (
                <ClientServiceZone client={client} onUnlink={handleClientUnlinked} />
            ) : null}

            <DiscardUnsavedChangesModal
                isOpen={leaveGuard.isAsking}
                onConfirm={leaveGuard.discard}
                onCancel={leaveGuard.stay}
            />

            {!skipTrainerProfile ? (
                <>
                    <PlanificarClientChoiceModal
                        open={planificarChoiceOpen}
                        onClose={() => setPlanificarChoiceOpen(false)}
                        clientName={clientName}
                        onUseTemplate={handleOpenUseTemplate}
                        onCreateCustomPlan={handleCreateCustomPlan}
                    />

                    <SelectTemplateModal
                        open={selectTemplateModalOpen}
                        onClose={() => setSelectTemplateModalOpen(false)}
                        onSelect={handleTemplateSelected}
                    />
                    <AssignTemplateModal
                        open={assignTemplateModalOpen}
                        onClose={() => {
                            setAssignTemplateModalOpen(false);
                            setSelectedTemplateId(null);
                            setSelectedTemplateName("");
                        }}
                        templateId={selectedTemplateId}
                        templateName={selectedTemplateName}
                        clientId={clientId}
                        clientName={clientName}
                        onSuccess={handleAssignTemplateSuccess}
                    />
                </>
            ) : null}

        </div>
        </ClientViewScopeContext.Provider>
    );
};
