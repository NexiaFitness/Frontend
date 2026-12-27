/**
 * SessionTemplatesTab.tsx — Plantillas de sesión: buscar, usar y borrar.
 *
 * Contexto: pestaña «Plantillas» de Sesiones. Una plantilla pública la usa toda la
 * organización, pero solo la borra quien la creó (own_session_template en la API).
 * Borrarla no toca las sesiones que ya se crearon con ella: llevan su propia copia.
 *
 * @author Frontend Team
 * @since v10.5.1
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Trash2 } from "lucide-react";
import { getMutationErrorMessage, labelSessionType } from "@nexia/shared";
import {
    useDeleteSessionTemplateMutation,
    useGetSessionTemplatesQuery,
} from "@nexia/shared/api/sessionProgrammingApi";
import type { SessionTemplate } from "@nexia/shared/types/sessionProgramming";
import { PeriodBlockIconButton } from "@/components/trainingPlans/periodization/PeriodBlockIconButton";
import { Button } from "@/components/ui/buttons";
import { EmptyState, LoadingSpinner, useToast } from "@/components/ui/feedback";
import { Input } from "@/components/ui/forms";
import { NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS, NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { PaginationBar } from "@/components/ui/pagination";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { scrollDashboardMainToTop } from "@/lib/dashboardScroll";
import { cn } from "@/lib/utils";
import {
    SESSION_TEMPLATES_COPY,
    SESSIONS_PAGE_EMPTY_ACTION,
    SESSIONS_PAGE_EMPTY_GLOW,
    SESSIONS_PAGE_EMPTY_SHELL,
    SESSIONS_PAGE_LIST,
    SESSIONS_PAGE_LOADING,
    SESSIONS_PAGE_SEARCH_ICON,
    SESSIONS_PAGE_SEARCH_INPUT,
    SESSIONS_PAGE_SEARCH_WRAP,
    SESSIONS_PAGE_TEMPLATE_ACTIONS,
    SESSIONS_PAGE_TEMPLATE_CARD,
    SESSIONS_PAGE_TEMPLATE_DELETE,
    SESSIONS_PAGE_TEMPLATE_META,
    SESSIONS_PAGE_TEMPLATE_TITLE,
    SESSIONS_PAGE_TOOLBAR,
    sessionTemplateMeta,
} from "./sessionsPagePresentation";

const PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;

export interface SessionTemplatesTabProps {
    trainerId: number | undefined;
}

export const SessionTemplatesTab: React.FC<SessionTemplatesTabProps> = ({ trainerId }) => {
    const navigate = useNavigate();
    const { showSuccess, showError } = useToast();
    const [search, setSearch] = useState("");
    const [searchDebounced, setSearchDebounced] = useState("");
    const [page, setPage] = useState(1);
    const [toDelete, setToDelete] = useState<SessionTemplate | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => setSearchDebounced(search.trim()), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [search]);

    const { data, isLoading, isError, refetch } = useGetSessionTemplatesQuery({
        skip: (page - 1) * PAGE_SIZE,
        limit: PAGE_SIZE,
        search: searchDebounced || undefined,
    });
    const [deleteTemplate, { isLoading: isDeleting }] = useDeleteSessionTemplateMutation();

    const templates = data?.items ?? [];
    const total = data?.total ?? 0;

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            await deleteTemplate(toDelete.id).unwrap();
            showSuccess(SESSION_TEMPLATES_COPY.deleted);
            // La última de la página deja una página vacía detrás.
            if (templates.length === 1 && page > 1) setPage(page - 1);
        } catch (err) {
            showError(getMutationErrorMessage(err));
        } finally {
            setToDelete(null);
        }
    };

    let content: React.ReactNode;
    if (isLoading) {
        content = (
            <div className={SESSIONS_PAGE_LOADING}>
                <LoadingSpinner size="md" />
            </div>
        );
    } else if (isError) {
        content = (
            <div className={SESSIONS_PAGE_EMPTY_SHELL}>
                <EmptyState
                    title={SESSION_TEMPLATES_COPY.loadError}
                    className="relative z-[1] py-8"
                    action={
                        <Button variant="outline-primary" size="sm" onClick={() => void refetch()}>
                            {SESSION_TEMPLATES_COPY.retry}
                        </Button>
                    }
                />
            </div>
        );
    } else if (templates.length === 0) {
        content = (
            <div className={SESSIONS_PAGE_EMPTY_SHELL}>
                <NexiaGlassAccentRim />
                <div className={SESSIONS_PAGE_EMPTY_GLOW} aria-hidden />
                {searchDebounced ? (
                    <EmptyState
                        title={SESSION_TEMPLATES_COPY.noMatchTitle}
                        description={SESSION_TEMPLATES_COPY.noMatchBody}
                        className="relative z-[1] py-8"
                    />
                ) : (
                    <EmptyState
                        title={SESSION_TEMPLATES_COPY.emptyTitle}
                        description={SESSION_TEMPLATES_COPY.emptyBody}
                        className="relative z-[1] py-8"
                        action={
                            <Button
                                variant="primary"
                                size="sm"
                                className={SESSIONS_PAGE_EMPTY_ACTION}
                                onClick={() => navigate("/dashboard/session-programming/create-session")}
                            >
                                <Plus className="size-4 shrink-0" aria-hidden />
                                {SESSION_TEMPLATES_COPY.emptyAction}
                            </Button>
                        }
                    />
                )}
            </div>
        );
    } else {
        content = (
            <>
                <div className={SESSIONS_PAGE_LIST}>
                    {templates.map((template) => (
                        <article key={template.id} className={SESSIONS_PAGE_TEMPLATE_CARD}>
                            <NexiaGlassAccentRim />
                            <div className="relative z-[1] min-w-0 flex-1">
                                <p className={SESSIONS_PAGE_TEMPLATE_TITLE}>{template.name}</p>
                                <p className={SESSIONS_PAGE_TEMPLATE_META}>
                                    {sessionTemplateMeta(labelSessionType(template.session_type), template)}
                                </p>
                            </div>
                            <div className={SESSIONS_PAGE_TEMPLATE_ACTIONS}>
                                <Button
                                    variant="outline-primary"
                                    size="sm"
                                    className="flex-1 sm:flex-none"
                                    onClick={() =>
                                        navigate(
                                            `/dashboard/session-programming/create-from-template/${template.id}`,
                                        )
                                    }
                                >
                                    {SESSION_TEMPLATES_COPY.use}
                                </Button>
                                {trainerId != null && template.trainer_id === trainerId ? (
                                    <PeriodBlockIconButton
                                        variant="delete"
                                        className={SESSIONS_PAGE_TEMPLATE_DELETE}
                                        aria-label={`Eliminar plantilla ${template.name}`}
                                        title={SESSION_TEMPLATES_COPY.deleteTitle}
                                        onClick={() => setToDelete(template)}
                                    >
                                        <Trash2 className="size-4 shrink-0" aria-hidden />
                                    </PeriodBlockIconButton>
                                ) : null}
                            </div>
                        </article>
                    ))}
                </div>
                <PaginationBar
                    currentPage={page}
                    totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
                    totalItems={total}
                    pageSize={PAGE_SIZE}
                    onPageChange={(next) => {
                        setPage(next);
                        scrollDashboardMainToTop("smooth");
                    }}
                />
            </>
        );
    }

    return (
        <>
            <div className={SESSIONS_PAGE_TOOLBAR}>
                <NexiaGlassAccentRim />
                <div className={cn(SESSIONS_PAGE_SEARCH_WRAP, "sm:ml-0 sm:w-full")}>
                    <Search className={SESSIONS_PAGE_SEARCH_ICON} aria-hidden />
                    <Input
                        type="text"
                        size="sm"
                        placeholder={SESSION_TEMPLATES_COPY.search}
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className={SESSIONS_PAGE_SEARCH_INPUT}
                        aria-label="Buscar plantillas"
                    />
                </div>
            </div>

            {content}

            <NexiaPremiumConfirmModal
                isOpen={toDelete != null}
                onClose={() => {
                    if (!isDeleting) setToDelete(null);
                }}
                onConfirm={() => void confirmDelete()}
                isLoading={isDeleting}
                loadingConfirmLabel={SESSION_TEMPLATES_COPY.deleting}
                title={SESSION_TEMPLATES_COPY.deleteTitle}
                description={
                    <>
                        Vas a eliminar{" "}
                        <span className={NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS}>«{toDelete?.name}»</span>.{" "}
                        {SESSION_TEMPLATES_COPY.deleteBody}
                    </>
                }
                confirmLabel={SESSION_TEMPLATES_COPY.delete}
                confirmVariant="destructive"
                closeOnBackdrop={!isDeleting}
                closeOnEsc={!isDeleting}
            />
        </>
    );
};
