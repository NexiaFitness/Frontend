/**
 * SessionsPage — Listado unificado de sesiones (training + standalone)
 *
 * VISTA_LISTADO_SESIONES Fase 2-7 · premium DESIGN_PREMIUM.md (paridad TrainingPlansPage).
 */

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Plus, CalendarDays } from "lucide-react";
import { SessionsPageToolbar } from "@/components/sessions/SessionsPageToolbar";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import { useGetSessionsQuery } from "@nexia/shared/api/sessionsApi";
import { useSelector } from "react-redux";
import type { RootState } from "@nexia/shared/store";
import type { SessionOut } from "@nexia/shared/types/sessions";
import { formatCalendarDate, isSessionPrescriptionLocked } from "@nexia/shared";
import { LoadingSpinner, EmptyState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/buttons";
import { PaginationBar } from "@/components/ui/pagination";
import { TabsBar } from "@/components/ui/tabs/TabsBar";
import { PageTitle } from "@/components/dashboard/shared";
import { SessionTemplatesTab } from "@/components/sessions/SessionTemplatesTab";
import { TrainerSessionsListRow } from "@/components/sessions/TrainerSessionsListRow";
import {
    SESSIONS_PAGE,
    SESSIONS_PAGE_COPY,
    SESSIONS_PAGE_EMPTY_GLOW,
    SESSIONS_PAGE_EMPTY_SHELL,
    SESSIONS_PAGE_EMPTY_ACTION,
    SESSIONS_PAGE_GLOW,
    SESSIONS_PAGE_HEADER,
    SESSIONS_PAGE_LIST,
    SESSIONS_PAGE_LOADING,
    SESSIONS_PAGE_PRIMARY_CTA,
    SESSIONS_PAGE_STACK,
    SESSIONS_PAGE_TITLE_WRAP,
    STATUS_FILTER_OPTIONS,
} from "@/components/sessions/sessionsPagePresentation";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";
import { scrollDashboardMainToTop } from "@/lib/dashboardScroll";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;


function resolveSessionsEmptyState(
    statusFilter: string,
    hasSecondaryFilters: boolean,
    totalSessionsAll: number
): { title: string; description?: string; showCreateAction: boolean } {
    if (statusFilter === "planned") {
        return {
            title: "Sin sesiones planificadas",
            description: hasSecondaryFilters
                ? "Prueba a cambiar el tipo, las fechas o la búsqueda."
                : undefined,
            showCreateAction: false,
        };
    }
    if (statusFilter === "started") {
        return {
            title: "Sin sesiones empezadas",
            description: hasSecondaryFilters
                ? "Prueba a cambiar el tipo, las fechas o la búsqueda."
                : undefined,
            showCreateAction: false,
        };
    }
    if (statusFilter === "completed") {
        return {
            title: "Sin sesiones completadas",
            description: hasSecondaryFilters
                ? "Prueba a cambiar el tipo, las fechas o la búsqueda."
                : undefined,
            showCreateAction: false,
        };
    }
    if (statusFilter === "cancelled") {
        return {
            title: "Sin sesiones canceladas",
            description: hasSecondaryFilters
                ? "Prueba a cambiar el tipo, las fechas o la búsqueda."
                : undefined,
            showCreateAction: false,
        };
    }
    if (totalSessionsAll === 0 && !hasSecondaryFilters) {
        return {
            title: "Sin sesiones",
            description:
                "Crea la primera sesión para empezar a programar entrenamientos con tus clientes.",
            showCreateAction: true,
        };
    }
    return {
        title: "Ninguna sesión encontrada",
        description: hasSecondaryFilters
            ? "Prueba a cambiar el tipo, las fechas o la búsqueda."
            : undefined,
        showCreateAction: false,
    };
}

function getDetailUrl(s: SessionOut): string {
    return s.session_kind === "training"
        ? `/dashboard/session-programming/sessions/${s.id}`
        : `/dashboard/standalone-sessions/${s.id}`;
}

function getEditUrl(s: SessionOut): string {
    return s.session_kind === "training"
        ? `/dashboard/session-programming/edit-session/${s.id}`
        : `/dashboard/standalone-sessions/${s.id}/edit`;
}

export const SessionsPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = useSelector((state: RootState) => state.auth.user);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

    const { data: trainerProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });
    const trainerId = trainerProfile?.id;

    const [statusFilter, setStatusFilter] = useState<string>("all");
    // En la URL: recargar o volver desde una plantilla deja la misma pestaña abierta.
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get("tab") === "templates" ? "templates" : "sessions";
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [dateFrom, setDateFrom] = useState<string>("");
    const [dateTo, setDateTo] = useState<string>("");
    const [search, setSearch] = useState("");
    const [searchDebounced, setSearchDebounced] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        const t = setTimeout(() => setSearchDebounced(search), 300);
        return () => clearTimeout(t);
    }, [search]);

    const handleStatusChange = (val: string) => {
        setStatusFilter(val);
        setPage(1);
    };
    const handleTypeChange = (val: string) => {
        setTypeFilter(val);
        setPage(1);
    };

    const handlePageChange = useCallback((newPage: number) => {
        setPage(newPage);
        scrollDashboardMainToTop("smooth");
    }, []);

    const skip = (page - 1) * PAGE_SIZE;

    const listQueryArgs = useMemo(
        () => ({
            trainerId: trainerId ?? 0,
            skip,
            limit: PAGE_SIZE,
            status: statusFilter === "all" ? undefined : statusFilter,
            sessionType: typeFilter === "all" ? undefined : typeFilter,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            search: searchDebounced.trim() || undefined,
            orderBy: "session_date" as const,
            order: "desc" as const,
        }),
        [trainerId, skip, statusFilter, typeFilter, dateFrom, dateTo, searchDebounced]
    );

    const skipSessionsQueries = !trainerId || !isAuthenticated;

    const sessionsCountBase = useMemo(
        () => ({
            trainerId: trainerId ?? 0,
            skip: 0,
            limit: 1,
            sessionType: typeFilter === "all" ? undefined : typeFilter,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            search: searchDebounced.trim() || undefined,
            orderBy: "session_date" as const,
            order: "desc" as const,
        }),
        [trainerId, typeFilter, dateFrom, dateTo, searchDebounced]
    );

    const { data, isLoading, isError } = useGetSessionsQuery(listQueryArgs, {
        skip: skipSessionsQueries,
    });

    const { data: countAllData } = useGetSessionsQuery(sessionsCountBase, {
        skip: skipSessionsQueries,
    });
    const { data: countPlannedData } = useGetSessionsQuery(
        { ...sessionsCountBase, status: "planned" },
        { skip: skipSessionsQueries }
    );
    const { data: countStartedData } = useGetSessionsQuery(
        { ...sessionsCountBase, status: "started" },
        { skip: skipSessionsQueries }
    );
    const { data: countCompletedData } = useGetSessionsQuery(
        { ...sessionsCountBase, status: "completed" },
        { skip: skipSessionsQueries }
    );
    const { data: countCancelledData } = useGetSessionsQuery(
        { ...sessionsCountBase, status: "cancelled" },
        { skip: skipSessionsQueries }
    );

    const statusCounts: Record<(typeof STATUS_FILTER_OPTIONS)[number]["value"], number> = {
        all: countAllData?.total ?? 0,
        planned: countPlannedData?.total ?? 0,
        started: countStartedData?.total ?? 0,
        completed: countCompletedData?.total ?? 0,
        cancelled: countCancelledData?.total ?? 0,
    };

    const items = data?.items ?? [];
    const total = data?.total ?? 0;

    const hasSecondaryFilters =
        typeFilter !== "all" || Boolean(dateFrom) || Boolean(dateTo) || Boolean(searchDebounced.trim());

    const sessionsEmptyState = useMemo(
        () => resolveSessionsEmptyState(statusFilter, hasSecondaryFilters, statusCounts.all),
        [statusFilter, hasSecondaryFilters, statusCounts.all]
    );

    const pageSubtitle =
        activeTab === "sessions"
            ? SESSIONS_PAGE_COPY.sessionsSubtitle(total)
            : SESSIONS_PAGE_COPY.templatesSubtitle;

    if (!trainerId && !isLoading) {
        return (
            <div className={SESSIONS_PAGE_LOADING}>
                <p className="text-sm text-muted-foreground">No se pudo cargar el perfil del entrenador.</p>
            </div>
        );
    }

    if (isLoading && !data) {
        return (
            <div className={SESSIONS_PAGE_LOADING}>
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className={SESSIONS_PAGE_LOADING}>
                <p className="text-sm text-destructive">Error al cargar las sesiones.</p>
            </div>
        );
    }

    return (
        <div className={cn(SESSIONS_PAGE, "relative")}>
            <div className={SESSIONS_PAGE_GLOW} aria-hidden />

            <div className={cn(SESSIONS_PAGE_STACK, "relative space-y-6")}>
                <div className={SESSIONS_PAGE_HEADER}>
                    <div className={SESSIONS_PAGE_TITLE_WRAP}>
                        <PageTitle
                            title={activeTab === "sessions" ? "Sesiones" : "Plantillas"}
                            subtitle={pageSubtitle}
                        />
                    </div>
                    {activeTab === "sessions" ? (
                        <Button
                            variant="primary"
                            size="sm"
                            className={SESSIONS_PAGE_PRIMARY_CTA}
                            onClick={() => navigate("/dashboard/session-programming/create-session")}
                        >
                            <Plus className="h-4 w-4 shrink-0" aria-hidden />
                            Nueva sesión
                        </Button>
                    ) : (
                        <Button
                            variant="primary"
                            size="sm"
                            className={SESSIONS_PAGE_PRIMARY_CTA}
                            onClick={() => navigate("/dashboard/session-programming/create-template")}
                        >
                            <Plus className="h-4 w-4 shrink-0" aria-hidden />
                            Nueva plantilla
                        </Button>
                    )}
                </div>

                <TabsBar
                    ariaLabel="Sesiones y plantillas"
                    value={activeTab}
                    onChange={(id) => {
                        if (id === "sessions" || id === "templates") {
                            setSearchParams(id === "templates" ? { tab: id } : {}, { replace: true });
                            scrollDashboardMainToTop();
                        }
                    }}
                    items={[
                        { id: "sessions", label: "Sesiones" },
                        { id: "templates", label: "Plantillas" },
                    ]}
                    distribute="equal"
                />

                {activeTab === "sessions" && (
                    <>
                        <SessionsPageToolbar
                            statusFilter={statusFilter}
                            statusCounts={statusCounts}
                            typeFilter={typeFilter}
                            dateFrom={dateFrom}
                            dateTo={dateTo}
                            search={search}
                            onStatusChange={handleStatusChange}
                            onTypeChange={handleTypeChange}
                            onDateFromChange={(v) => {
                                setDateFrom(v);
                                setPage(1);
                            }}
                            onDateToChange={(v) => {
                                setDateTo(v);
                                setPage(1);
                            }}
                            onSearchChange={(v) => {
                                setSearch(v);
                                setPage(1);
                            }}
                            onClearSecondary={() => {
                                setTypeFilter("all");
                                setDateFrom("");
                                setDateTo("");
                                setPage(1);
                            }}
                        />

                        {items.length === 0 ? (
                            <div className={SESSIONS_PAGE_EMPTY_SHELL}>
                                <NexiaGlassAccentRim />
                                <div className={SESSIONS_PAGE_EMPTY_GLOW} aria-hidden />
                                <EmptyState
                                    icon={<CalendarDays className="text-primary/70" />}
                                    title={sessionsEmptyState.title}
                                    description={sessionsEmptyState.description}
                                    className="relative z-[1] py-8"
                                    action={
                                        sessionsEmptyState.showCreateAction ? (
                                            <Button
                                                variant="primary"
                                                size="sm"
                                                className={SESSIONS_PAGE_EMPTY_ACTION}
                                                onClick={() =>
                                                    navigate("/dashboard/session-programming/create-session")
                                                }
                                            >
                                                <Plus className="size-4 shrink-0" aria-hidden />
                                                Crear primera sesión
                                            </Button>
                                        ) : undefined
                                    }
                                />
                            </div>
                        ) : (
                            <>
                                <div className={SESSIONS_PAGE_LIST}>
                                    {items.map((s) => (
                                        <TrainerSessionsListRow
                                            key={`${s.session_kind}-${s.id}`}
                                            session={s}
                                            formatDate={formatCalendarDate}
                                            onOpen={() =>
                                                navigate(getDetailUrl(s), {
                                                    state: returnToStateFromView(location),
                                                })
                                            }
                                            onEdit={
                                                isSessionPrescriptionLocked(s)
                                                    ? undefined
                                                    : () => navigate(getEditUrl(s))
                                            }
                                        />
                                    ))}
                                </div>
                                <PaginationBar
                                    currentPage={page}
                                    totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
                                    totalItems={total}
                                    pageSize={PAGE_SIZE}
                                    onPageChange={handlePageChange}
                                />
                            </>
                        )}
                    </>
                )}

                {activeTab === "templates" && <SessionTemplatesTab trainerId={trainerId} />}
            </div>
        </div>
    );
};
