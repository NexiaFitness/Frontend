/**
 * OrgClientsView.tsx — Clientes con responsable, estado y cumplimiento.
 * Contexto: F1-P5b. La fila abre el resumen. Asignar o Reasignar vive en la ficha.
 * Notas de mantenimiento: la sede solo entra si quien mira ve más de un centro.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { useMemo } from "react";
import { responsibleAction, type SupervisionQueueItem, type SupervisionRosterRow } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert, NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaFilterBar } from "@/components/ui/filters/NexiaFilterBar";
import { PaginationBar } from "@/components/ui/pagination/PaginationBar";
import { NexiaDataTable, type NexiaDataTableColumn, type NexiaSortDirection } from "@/components/ui/table";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { LeftClientsSection } from "@/components/clients/LeftClientsSection";
import { OrgClientPanel } from "./OrgClientPanel";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    adherenceLabel,
    lastSessionLabel,
    nextSessionLabel,
    personLabel,
    reasonLabel,
    severityTone,
    unreadableRosterLabel,
} from "./orgSupervisionCopy";
import { readClientView, type OrgClientView } from "./orgSupervisionList";
import { SERVICE_PAUSED_LABEL } from "@/components/clients/clientLeavePresentation";
import type { ServiceAction } from "@/hooks/clients/useClientServiceChange";
import {
    ORG_CLIENT_VIEW_ALL,
    ORG_CLIENT_VIEW_ATTENTION,
    ORG_CLIENT_VIEW_LABEL,
    ORG_CLIENT_VIEW_NO_TRAINER,
    ORG_CLIENT_VIEW_INACTIVE_14D,
    ORG_CLIENTS_CAPTION,
    ORG_CLIENTS_SEARCH_LABEL,
    ORG_CLIENTS_SEARCH_PLACEHOLDER,
    ORG_CLIENTS_TITLE,
    ORG_COLUMN_ADHERENCE,
    ORG_COLUMN_LAST_NAME,
    ORG_COLUMN_LAST_SESSION,
    ORG_COLUMN_NAME,
    ORG_COLUMN_NEXT_SESSION,
    ORG_COLUMN_SITE,
    ORG_COLUMN_STATUS,
    ORG_CELL_EMPTY,
    ORG_CENTER_FILTER_ALL,
    ORG_COLUMN_TRAINER,
    ORG_EMPTY_CLIENTS_ACTION,
    ORG_INVITE_ATHLETE,
    ORG_EMPTY_CLIENTS_BODY,
    ORG_EMPTY_CLIENTS_TITLE,
    ORG_EMPTY_FILTER_BODY,
    ORG_EMPTY_FILTER_TITLE,
    ORG_FILTER_CLEAR,
    ORG_NO_SITE,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
    ORG_STATUS_INACTIVE,
    ORG_STATUS_OK,
    ORG_TRAINER_FILTER_ALL,
    ORG_TRAINER_FILTER_LABEL,
    orgCountLabel,
} from "./organizationPortalPresentation";
import { ORG_PORTAL_PAGE_SIZE as PAGE_SIZE, type OrgSort } from "./orgPortalRoster";

export interface OrgClientsViewProps {
    clients: SupervisionRosterRow[];
    leftClients?: SupervisionRosterRow[];
    orgId?: number | null;
    /** Roster rows the reader set aside. Above zero, the screen says so. */
    unreadableClients?: number;
    totalClients: number;
    filteredCount: number;
    attention: Map<number, SupervisionQueueItem>;
    gyms: { id: number; name: string }[];
    trainers: { value: string; label: string }[];
    showSite: boolean;
    query: string;
    trainerId: string;
    centerId: string;
    view: OrgClientView;
    sort: OrgSort | null;
    page: number;
    totalPages: number;
    openClient: SupervisionRosterRow | null;
    openMissing: boolean;
    openReason: SupervisionQueueItem | null;
    status: OrgQueryStatus;
    error: unknown;
    onQueryChange: (value: string) => void;
    onTrainerChange: (value: string) => void;
    onCenterChange: (value: string) => void;
    onViewChange: (value: OrgClientView) => void;
    onSortChange: (columnId: string, direction: NexiaSortDirection) => void;
    onPageChange: (page: number) => void;
    onClear: () => void;
    onCloseClient: () => void;
    onAssignResponsible: () => void;
    onLeave?: () => void;
    onReactivate?: () => void;
    onPause?: () => void;
    onResume?: () => void;
    servicePending?: ServiceAction | null;
    serviceError?: string | null;
    onRetry: () => void;
    onInvite: () => void;
    clientHref: (clientId: number) => string;
    clientDetailHref?: (clientId: number) => string;
    today?: Date;
}

export const OrgClientsView: React.FC<OrgClientsViewProps> = ({
    clients,
    leftClients = [],
    orgId = null,
    unreadableClients = 0,
    totalClients,
    filteredCount,
    attention,
    gyms,
    trainers,
    showSite,
    query,
    trainerId,
    centerId,
    view,
    sort,
    page,
    totalPages,
    openClient,
    openMissing,
    openReason,
    status,
    error,
    onQueryChange,
    onTrainerChange,
    onCenterChange,
    onViewChange,
    onSortChange,
    onPageChange,
    onClear,
    onCloseClient,
    onAssignResponsible,
    onLeave,
    onReactivate,
    onPause,
    onResume,
    servicePending = null,
    serviceError = null,
    onRetry,
    onInvite,
    clientHref,
    clientDetailHref = clientHref,
    today = new Date(),
}) => {
    const columns = useMemo<NexiaDataTableColumn<SupervisionRosterRow>[]>(() => {
        const base: NexiaDataTableColumn<SupervisionRosterRow>[] = [
            {
                id: "nombre",
                header: ORG_COLUMN_NAME,
                priority: 1,
                sortable: true,
                cell: (client) => client.nombre,
            },
            {
                id: "apellidos",
                header: ORG_COLUMN_LAST_NAME,
                priority: 1,
                sortable: true,
                cell: (client) => client.apellidos,
            },
            {
                id: "trainer",
                header: ORG_COLUMN_TRAINER,
                priority: 1,
                cell: (client) =>
                    client.trainer_id == null ? (
                        <span className="text-muted-foreground">{ORG_CELL_EMPTY}</span>
                    ) : (
                        personLabel(client.trainer_nombre ?? "", client.trainer_apellidos ?? "")
                    ),
            },
            {
                id: "status",
                header: ORG_COLUMN_STATUS,
                priority: 1,
                cell: (client) => statusCell(client, attention),
            },
            {
                id: "adherence",
                header: ORG_COLUMN_ADHERENCE,
                priority: 2,
                sortable: true,
                cell: (client) =>
                    adherenceLabel(
                        client.adherence_status,
                        client.adherence_completed,
                        client.adherence_due,
                        client.adherence_ratio,
                    ),
            },
            {
                id: "last",
                header: ORG_COLUMN_LAST_SESSION,
                priority: 2,
                sortable: true,
                cell: (client) => lastSessionLabel(client.last_completed_on, today),
            },
            {
                id: "next",
                header: ORG_COLUMN_NEXT_SESSION,
                priority: 3,
                sortable: true,
                cell: (client) => nextSessionLabel(client.next_session_on, today),
            },
        ];
        if (!showSite) return base;
        return [
            ...base,
            {
                id: "site",
                header: ORG_COLUMN_SITE,
                priority: 3,
                cell: (client) => client.home_gym_name ?? gyms.find((gym) => gym.id === client.home_gym_id)?.name ?? ORG_NO_SITE,
            },
        ];
    }, [attention, gyms, showSite, today]);

    const rosterEmpty = status === "ready" && totalClients === 0 && leftClients.length === 0;
    const filterEmpty = status === "ready" && totalClients > 0 && filteredCount === 0;
    const filtersActive =
        query.trim().length > 0 || view !== "todos" || trainerId !== "" || centerId !== "";
    const panelOpen = openClient != null || openMissing;
    const countSubtitle =
        status === "ready" ? orgCountLabel(totalClients, "cliente", "clientes") : undefined;
    const pageHeader = useOrgPortalPageHeader(ORG_CLIENTS_TITLE, countSubtitle);

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <OrgPortalHeader
                        eyebrow={pageHeader.eyebrow}
                        title={pageHeader.title}
                        subtitle={pageHeader.subtitle}
                    />
                    {status === "ready" && totalClients > 0 ? (
                        <Button type="button" onClick={onInvite}>
                            {ORG_INVITE_ATHLETE}
                        </Button>
                    ) : null}
                </div>
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : rosterEmpty ? (
                    <NexiaEmptyState
                        title={ORG_EMPTY_CLIENTS_TITLE}
                        description={ORG_EMPTY_CLIENTS_BODY}
                        action={
                            <Button type="button" onClick={onInvite}>
                                {ORG_EMPTY_CLIENTS_ACTION}
                            </Button>
                        }
                    />
                ) : (
                    <>
                        {status === "ready" && unreadableClients > 0 ? (
                            <Alert variant="warning">{unreadableRosterLabel(unreadableClients)}</Alert>
                        ) : null}
                        {status === "ready" ? (
                            <NexiaFilterBar
                                search={{
                                    value: query,
                                    onChange: onQueryChange,
                                    label: ORG_CLIENTS_SEARCH_LABEL,
                                    placeholder: ORG_CLIENTS_SEARCH_PLACEHOLDER,
                                }}
                                segments={{
                                    ariaLabel: ORG_CLIENT_VIEW_LABEL,
                                    value: view,
                                    onChange: (id) => onViewChange(readClientView(id)),
                                    items: [
                                        { id: "todos", label: ORG_CLIENT_VIEW_ALL },
                                        { id: "atencion", label: ORG_CLIENT_VIEW_ATTENTION },
                                        { id: "sin-entrenador", label: ORG_CLIENT_VIEW_NO_TRAINER },
                                        { id: "en-pausa", label: SERVICE_PAUSED_LABEL },
                                        { id: "sin-entrenar-14d", label: ORG_CLIENT_VIEW_INACTIVE_14D },
                                    ],
                                }}
                                selects={[
                                    ...(showSite
                                        ? [
                                              {
                                                  id: "org-client-center",
                                                  label: ORG_COLUMN_SITE,
                                                  value: centerId,
                                                  onChange: onCenterChange,
                                                  options: [
                                                      { value: "", label: ORG_CENTER_FILTER_ALL },
                                                      ...gyms.map((gym) => ({ value: String(gym.id), label: gym.name })),
                                                  ],
                                              },
                                          ]
                                        : []),
                                    {
                                        id: "org-client-trainer",
                                        label: ORG_TRAINER_FILTER_LABEL,
                                        value: trainerId,
                                        onChange: onTrainerChange,
                                        options: [{ value: "", label: ORG_TRAINER_FILTER_ALL }, ...trainers],
                                    },
                                ]}
                                onClear={filtersActive ? onClear : undefined}
                                clearLabel={ORG_FILTER_CLEAR}
                                resultLabel={
                                    filtersActive ? orgCountLabel(filteredCount, "cliente", "clientes") : undefined
                                }
                            />
                        ) : null}
                        {totalClients === 0 && status === "ready" ? null : filterEmpty ? (
                            <NexiaEmptyState title={ORG_EMPTY_FILTER_TITLE} description={ORG_EMPTY_FILTER_BODY} />
                        ) : (
                            <NexiaDataTable
                                caption={ORG_CLIENTS_CAPTION}
                                columns={columns}
                                rows={status === "ready" ? clients : []}
                                getRowKey={(client) => String(client.client_id)}
                                getRowLabel={(client) => personLabel(client.nombre, client.apellidos)}
                                getRowHref={(client) => clientHref(client.client_id)}
                                sort={sort}
                                onSortChange={onSortChange}
                                status={status === "loading" ? "loading" : "ready"}
                                pagination={
                                    status === "ready" && totalPages > 1 ? (
                                        <PaginationBar
                                            currentPage={page}
                                            totalPages={totalPages}
                                            totalItems={filteredCount}
                                            pageSize={PAGE_SIZE}
                                            onPageChange={onPageChange}
                                        />
                                    ) : null
                                }
                            />
                        )}
                        {orgId != null ? (
                            <LeftClientsSection
                                orgId={orgId}
                                people={leftClients.map((client) => ({
                                    id: client.client_id,
                                    nombre: client.nombre,
                                    apellidos: client.apellidos,
                                }))}
                            />
                        ) : null}
                    </>
                )}
            </div>
            <OrgClientPanel
                open={panelOpen}
                client={openClient}
                reason={openReason}
                missing={openMissing}
                showSite={showSite}
                assignLabel={responsibleAction(openClient?.trainer_id != null)}
                onAssign={onAssignResponsible}
                onLeave={onLeave}
                onReactivate={onReactivate}
                onPause={onPause}
                onResume={onResume}
                servicePending={servicePending}
                serviceError={serviceError}
                onClose={onCloseClient}
                clientDetailHref={clientDetailHref}
                today={today}
            />
        </div>
    );
};

function statusCell(client: SupervisionRosterRow, attention: Map<number, SupervisionQueueItem>) {
    const item = attention.get(client.client_id);
    if (item != null) {
        return <Badge variant={NEXIA_TONE_BADGE_VARIANT[severityTone(item.severity)]}>{reasonLabel(item.code)}</Badge>;
    }
    if (!client.is_active) return ORG_STATUS_INACTIVE;
    if (client.service_status === "paused") return <Badge variant={NEXIA_TONE_BADGE_VARIANT.neutral}>{SERVICE_PAUSED_LABEL}</Badge>;
    return ORG_STATUS_OK;
}
