/**
 * useOrgClients.ts — Roster de clientes, filtro y página.
 * Contexto: F1-P5b. Columnas que caben en OrgClientOut. La sede solo entra
 * en el filtro cuando hay más de un centro.
 * Notas de mantenimiento: el orden es local sobre el listado que ya devolvió la API.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useMemo } from "react";
import { useGetOrgClientsQuery, type OrgClientOut } from "@nexia/shared";
import { filterOrgClients, slicePage, sortByColumn } from "@/components/organization/orgPortalRoster";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgListParams } from "./useOrgListParams";

function readClient(client: OrgClientOut, columnId: string): string | number {
    if (columnId === "apellidos") return client.apellidos;
    if (columnId === "mail") return client.mail;
    return client.nombre;
}

export function useOrgClients() {
    const { activeOrgId, org, gymsQuery, showSite } = useOrgCompany();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const clientsQuery = useGetOrgClientsQuery(activeOrgId ?? 0, { skip: !companyReady });
    const list = useOrgListParams();
    const clients = useMemo(() => clientsQuery.data ?? [], [clientsQuery.data]);
    const gyms = useMemo(() => gymsQuery.data ?? [], [gymsQuery.data]);

    const filtered = useMemo(
        () => sortByColumn(filterOrgClients(clients, list.query, list.siteId, showSite), list.sort, readClient),
        [clients, list.query, list.siteId, list.sort, showSite],
    );
    const page = slicePage(filtered, list.page);

    return {
        orgName: org?.name ?? "",
        clients: page.rows,
        totalClients: clients.length,
        filteredCount: page.total,
        gyms,
        showSite,
        query: list.query,
        siteId: showSite ? list.siteId : "",
        sort: list.sort,
        page: page.page,
        totalPages: page.totalPages,
        setQuery: list.setQuery,
        setSiteId: list.setSiteId,
        setSort: list.setSort,
        setPage: list.setPage,
        clear: list.clear,
        error: clientsQuery.isError ? clientsQuery.error : gymsQuery.error,
        onRetry: () => {
            if (clientsQuery.isError) void clientsQuery.refetch();
            if (gymsQuery.isError) void gymsQuery.refetch();
        },
        status: companyReady ? orgQueryStatus(clientsQuery, gymsQuery) : "loading",
    };
}
