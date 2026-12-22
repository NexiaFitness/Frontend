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
import { Alert, NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaFilterBar } from "@/components/ui/filters/NexiaFilterBar";
import { PaginationBar } from "@/components/ui/pagination/PaginationBar";
import { NexiaDataTable, type NexiaSortDirection } from "@/components/ui/table";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { SERVICE_PAUSED_LABEL } from "@/components/clients/clientLeavePresentation";
import { LeftClientsSection } from "@/components/clients/LeftClientsSection";
import { OrgClientPanel } from "./OrgClientPanel";
import { OrgClientPickBar } from "./OrgClientPickBar";
import { OrgPortalHeader } from "./OrgPortalHeader";
import { ORG_TRANSFER_TITLE } from "./orgClientTransferCopy";
import { orgClientsColumns } from "./orgClientsColumns";
import { personLabel, unreadableRosterLabel } from "./orgSupervisionCopy";
import { readClientView, type OrgClientView } from "./orgSupervisionList";
import type { ServiceAction } from "@/hooks/clients/useClientServiceChange";
import type { OrgClientPick } from "@/hooks/organization/useOrgClientPick";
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
    ORG_COLUMN_SITE,
    ORG_CENTER_FILTER_ALL,
    ORG_EMPTY_CLIENTS_ACTION,
    ORG_INVITE_ATHLETE,
    ORG_EMPTY_CLIENTS_BODY,
    ORG_EMPTY_CLIENTS_TITLE,
    ORG_EMPTY_FILTER_BODY,
    ORG_EMPTY_FILTER_TITLE,
    ORG_FILTER_CLEAR,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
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
    /** Elegir varios para cambiarlos de centro. Nulo con un solo centro. */
    pick?: OrgClientPick | null;
    onMovePicked?: () => void;
    onMoveOpen?: () => void;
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
    pick = null,
    onMovePicked,
    onMoveOpen,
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
    const columns = useMemo(
        () => orgClientsColumns({ attention, gyms, showSite, today, pick }),
        [attention, gyms, pick, showSite, today],
    );
    const picking = pick?.picking === true;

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
                        <div className="flex flex-col-reverse gap-2 sm:flex-row">
                            {pick != null && !picking ? (
                                <Button type="button" variant="ghost-primary" onClick={pick.start}>
                                    {ORG_TRANSFER_TITLE}
                                </Button>
                            ) : null}
                            <Button type="button" onClick={onInvite}>
                                {ORG_INVITE_ATHLETE}
                            </Button>
                        </div>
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
                        {pick != null && picking && onMovePicked != null ? (
                            <OrgClientPickBar pick={pick} onMove={onMovePicked} />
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
                                getRowHref={picking ? undefined : (client) => clientHref(client.client_id)}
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
                onMove={pick == null ? undefined : onMoveOpen}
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
