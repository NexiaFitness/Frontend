/**
 * useOrgClients.ts — Roster de supervisión, filtros y ficha abierta.
 * Contexto: F1-P5b. La cola aporta el estado. El roster aporta el resto.
 * Notas de mantenimiento: si la cola falla, no se pinta «Al día» por defecto.
 * Las filas del roster que el lector aparta llegan como `unreadableClients`.
 * Si el cliente abierto deja la lista (cambia de centro), el panel se cierra; el aviso de que no
 * está es solo para un enlace a alguien que nunca estuvo.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useEffect, useMemo, useState } from "react";
import { splitServiceRoster, useGetOrgSupervisionQueueQuery, useGetOrgSupervisionRosterQuery } from "@nexia/shared";
import { slicePage } from "@/components/organization/orgPortalRoster";
import { filterRoster, orderRoster, queueByClient, trainerOptions } from "@/components/organization/orgSupervisionList";
import { orgClientDetailPath, orgClientPanelPath } from "@/components/organization/orgPortalPaths";
import { useOrgCompany, type OrgQueryStatus } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { orgSupervisionQuery } from "./orgSupervisionScope";
import { useOrgListParams } from "./useOrgListParams";
import { useOrgClientPick } from "./useOrgClientPick";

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
    const pick = useOrgClientPick(inService, filtered);
    const openId = Number(list.clientId);
    const openClient = roster.find((row) => row.client_id === openId) ?? null;
    const absent = list.clientId.length > 0 && rosterQuery.isSuccess && openClient == null;
    const [shownId, setShownId] = useState<number | null>(null);
    const gone = absent && shownId === openId;
    const { setClientId } = list;

    useEffect(() => {
        if (openClient != null) setShownId(openClient.client_id);
        else if (gone) setClientId("");
    }, [gone, openClient, setClientId]);

    return {
        clients: page.rows,
        /** Con un solo centro no hay adónde ir. */
        pick: showSite ? pick : null,
        leftClients: left,
        unreadableClients: rosterQuery.data?.unreadable ?? 0,
        activeOrgId,
        totalClients: inService.length,
        filteredCount: page.total,
        attention,
        gyms,
        trainers: trainerOptions(inService),
        showSite: showSite && !isCenterScope,
        /** Se mira un solo centro: quien cambia de centro sale de la lista. */
        isCenterScope,
        query: list.query,
        trainerId: list.trainerId,
        centerId: list.gymId,
        view: list.view,
        sort: list.sort,
        page: page.page,
        totalPages: page.totalPages,
        openClient,
        openMissing: absent && !gone,
        openReason: openClient == null ? null : attention.get(openClient.client_id) ?? null,
        setQuery: list.setQuery,
        setTrainerId: list.setTrainerId,
        setCenterId: list.setGymId,
        setView: list.setView,
        closeClient: () => setClientId(""),
        clientHref: (clientId: number) => orgClientPanelPath(gymId, clientId, list.params),
        clientDetailHref: (clientId: number) => orgClientDetailPath(gymId, clientId),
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
