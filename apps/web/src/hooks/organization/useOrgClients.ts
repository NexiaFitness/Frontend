/**
 * useOrgClients.ts — Roster de supervisión, filtros y ficha abierta.
 * Contexto: F1-P5b. La cola aporta el estado. El roster aporta el resto.
 * Notas de mantenimiento: si la cola falla, no se pinta «Al día» por defecto.
 * Las filas del roster que el lector aparta llegan como `unreadableClients`.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useMemo } from "react";
import { splitServiceRoster, useGetOrgSupervisionQueueQuery, useGetOrgSupervisionRosterQuery } from "@nexia/shared";
import { slicePage } from "@/components/organization/orgPortalRoster";
import { filterRoster, orderRoster, queueByClient, trainerOptions } from "@/components/organization/orgSupervisionList";
import { orgPortalPathForSection } from "@/components/organization/orgPortalPaths";
import { useOrgCompany, type OrgQueryStatus } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { orgSupervisionQuery } from "./orgSupervisionScope";
import { useOrgListParams } from "./useOrgListParams";

function readStatus(
    ready: boolean,
    queries: { isError: boolean; isSuccess: boolean }[],
): OrgQueryStatus {
    if (!ready) return "loading";
    if (queries.some((query) => query.isError)) return "error";
    if (queries.every((query) => query.isSuccess)) return "ready";
    return "loading";
}

function readRoster(row: Parameters<typeof orderRoster>[0][number], columnId: string): string | number {
    if (columnId === "apellidos") return row.apellidos;
    if (columnId === "adherence") return row.adherence_ratio ?? -1;
    if (columnId === "last") return row.last_completed_on ?? "";
    if (columnId === "next") return row.next_session_on ?? "";
    return row.nombre;
}

export function useOrgClients() {
    const { activeOrgId, org, gymsQuery, showSite } = useOrgCompany();
    const { gymId, isCenterScope } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const scope = orgSupervisionQuery(activeOrgId ?? 0, gymId);
    const rosterQuery = useGetOrgSupervisionRosterQuery(scope, { skip: !companyReady });
    const queueQuery = useGetOrgSupervisionQueueQuery(scope, { skip: !companyReady });
    const list = useOrgListParams();
    const roster = useMemo(() => rosterQuery.data?.rows ?? [], [rosterQuery.data]);
    const { inService, left } = useMemo(() => splitServiceRoster(roster), [roster]);
    const attention = useMemo(() => queueByClient(queueQuery.data ?? []), [queueQuery.data]);
    const gyms = useMemo(() => gymsQuery.data ?? [], [gymsQuery.data]);

    const filtered = useMemo(
        () =>
            orderRoster(
                filterRoster(inService, attention, list.query, list.view, list.trainerId, list.gymId),
                attention,
                list.sort,
                readRoster,
            ),
        [attention, inService, list.gymId, list.query, list.sort, list.trainerId, list.view],
    );
    const page = slicePage(filtered, list.page);
    const openId = Number(list.clientId);
    const openClient = roster.find((row) => row.client_id === openId) ?? null;

    return {
        clients: page.rows,
        leftClients: left,
        unreadableClients: rosterQuery.data?.unreadable ?? 0,
        activeOrgId,
        totalClients: inService.length,
        filteredCount: page.total,
        attention,
        gyms,
        trainers: trainerOptions(inService),
        showSite: showSite && !isCenterScope,
        query: list.query,
        trainerId: list.trainerId,
        centerId: list.gymId,
        view: list.view,
        sort: list.sort,
        page: page.page,
        totalPages: page.totalPages,
        openClient,
        openMissing: list.clientId.length > 0 && rosterQuery.isSuccess && openClient == null,
        openReason: openClient == null ? null : attention.get(openClient.client_id) ?? null,
        setQuery: list.setQuery,
        setTrainerId: list.setTrainerId,
        setCenterId: list.setGymId,
        setView: list.setView,
        closeClient: () => list.setClientId(""),
        clientHref: (clientId: number) => {
            const next = new URLSearchParams();
            if (list.query.length > 0) next.set("q", list.query);
            if (list.trainerId.length > 0) next.set("entrenador", list.trainerId);
            if (list.gymId.length > 0) next.set("centro", list.gymId);
            if (list.view !== "todos") next.set("vista", list.view);
            next.set("cliente", String(clientId));
            const base = orgPortalPathForSection("clients", gymId);
            return `${base}?${next.toString()}`;
        },
        setSort: list.setSort,
        setPage: list.setPage,
        clear: list.clear,
        error: rosterQuery.isError ? rosterQuery.error : queueQuery.isError ? queueQuery.error : gymsQuery.error,
        onRetry: () => {
            if (rosterQuery.isError) void rosterQuery.refetch();
            if (queueQuery.isError) void queueQuery.refetch();
            if (gymsQuery.isError) void gymsQuery.refetch();
        },
        status: readStatus(companyReady, [rosterQuery, queueQuery, gymsQuery]),
    };
}
