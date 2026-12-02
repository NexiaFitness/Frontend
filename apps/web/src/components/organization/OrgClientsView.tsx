/**
 * OrgClientsView.tsx — Roster de la empresa en NexiaDataTable.
 * Contexto: F1-P5b. Nombre, apellidos, correo y, si hay más de un centro, sede.
 * Notas de mantenimiento: la fila no abre ficha. Reasignar no existe en esta vista.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import type { OrgClientOut, OrgGymSummary } from "@nexia/shared";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaFilterBar } from "@/components/ui/filters/NexiaFilterBar";
import { PaginationBar } from "@/components/ui/pagination/PaginationBar";
import { NexiaDataTable, type NexiaDataTableColumn, type NexiaSortDirection } from "@/components/ui/table";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    ORG_CLIENTS_CAPTION,
    ORG_CLIENTS_SEARCH_LABEL,
    ORG_CLIENTS_SEARCH_PLACEHOLDER,
    ORG_CLIENTS_TITLE,
    ORG_COLUMN_EMAIL,
    ORG_COLUMN_LAST_NAME,
    ORG_COLUMN_NAME,
    ORG_COLUMN_SITE,
    ORG_EMPTY_CLIENTS_ACTION,
    ORG_EMPTY_CLIENTS_BODY,
    ORG_EMPTY_CLIENTS_TITLE,
    ORG_EMPTY_FILTER_BODY,
    ORG_EMPTY_FILTER_TITLE,
    ORG_FILTER_CLEAR,
    ORG_NO_MAIL,
    ORG_NO_SITE,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
    ORG_SITE_FILTER_ALL,
    ORG_SITE_FILTER_LABEL,
    orgCountLabel,
    orgPersonName,
} from "./organizationPortalPresentation";
import { ORG_PORTAL_PAGE_SIZE as PAGE_SIZE, type OrgSort } from "./orgPortalRoster";

export interface OrgClientsViewProps {
    clients: OrgClientOut[];
    totalClients: number;
    filteredCount: number;
    gyms: OrgGymSummary[];
    showSite: boolean;
    query: string;
    siteId: string;
    sort: OrgSort | null;
    page: number;
    totalPages: number;
    status: OrgQueryStatus;
    error: unknown;
    onQueryChange: (value: string) => void;
    onSiteChange: (value: string) => void;
    onSortChange: (columnId: string, direction: NexiaSortDirection) => void;
    onPageChange: (page: number) => void;
    onClear: () => void;
    onRetry: () => void;
}

function siteName(gyms: OrgGymSummary[], homeGymId: number | null): string {
    if (homeGymId == null) return ORG_NO_SITE;
    return gyms.find((gym) => gym.id === homeGymId)?.name ?? ORG_NO_SITE;
}

export const OrgClientsView: React.FC<OrgClientsViewProps> = ({
    clients,
    totalClients,
    filteredCount,
    gyms,
    showSite,
    query,
    siteId,
    sort,
    page,
    totalPages,
    status,
    error,
    onQueryChange,
    onSiteChange,
    onSortChange,
    onPageChange,
    onClear,
    onRetry,
}) => {
    const columns = useMemo<NexiaDataTableColumn<OrgClientOut>[]>(() => {
        const base: NexiaDataTableColumn<OrgClientOut>[] = [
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
                id: "mail",
                header: ORG_COLUMN_EMAIL,
                priority: 2,
                sortable: true,
                cell: (client) => (client.mail.length > 0 ? client.mail : ORG_NO_MAIL),
            },
        ];
        if (!showSite) return base;
        return [
            ...base,
            {
                id: "site",
                header: ORG_COLUMN_SITE,
                priority: 2,
                cell: (client) => siteName(gyms, client.home_gym_id),
            },
        ];
    }, [gyms, showSite]);

    const rosterEmpty = status === "ready" && totalClients === 0;
    const filterEmpty = status === "ready" && totalClients > 0 && filteredCount === 0;

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgPortalHeader
                    title={ORG_CLIENTS_TITLE}
                    subtitle={status === "ready" ? orgCountLabel(totalClients, "cliente", "clientes") : undefined}
                />
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : rosterEmpty ? (
                    <NexiaEmptyState
                        title={ORG_EMPTY_CLIENTS_TITLE}
                        description={ORG_EMPTY_CLIENTS_BODY}
                        action={
                            <Link to="/dashboard/org/team" className={buttonClass("ghost-primary", "sm")}>
                                {ORG_EMPTY_CLIENTS_ACTION}
                            </Link>
                        }
                    />
                ) : (
                    <>
                        {status === "ready" ? (
                            <NexiaFilterBar
                                search={{
                                    value: query,
                                    onChange: onQueryChange,
                                    label: ORG_CLIENTS_SEARCH_LABEL,
                                    placeholder: ORG_CLIENTS_SEARCH_PLACEHOLDER,
                                }}
                                selects={
                                    showSite
                                        ? [
                                              {
                                                  id: "org-client-site",
                                                  label: ORG_SITE_FILTER_LABEL,
                                                  value: siteId,
                                                  onChange: onSiteChange,
                                                  options: [
                                                      { value: "", label: ORG_SITE_FILTER_ALL },
                                                      ...gyms.map((gym) => ({ value: String(gym.id), label: gym.name })),
                                                  ],
                                              },
                                          ]
                                        : undefined
                                }
                                onClear={onClear}
                                clearLabel={ORG_FILTER_CLEAR}
                                resultLabel={orgCountLabel(filteredCount, "cliente", "clientes")}
                            />
                        ) : null}
                        {filterEmpty ? (
                            <NexiaEmptyState title={ORG_EMPTY_FILTER_TITLE} description={ORG_EMPTY_FILTER_BODY} />
                        ) : (
                            <NexiaDataTable
                                caption={ORG_CLIENTS_CAPTION}
                                columns={columns}
                                rows={status === "ready" ? clients : []}
                                getRowKey={(client) => String(client.id)}
                                getRowLabel={(client) => orgPersonName(client.nombre, client.apellidos)}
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
                    </>
                )}
            </div>
        </div>
    );
};
