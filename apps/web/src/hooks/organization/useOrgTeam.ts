/**
 * useOrgTeam.ts — Quien ya tiene ficha de entrenador, tenga clientes o no.
 * Contexto: F1-P5b lee /supervision/trainers?include_without_clients=true.
 * Notas de mantenimiento: Inicio usa la misma ruta sin ese parámetro.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useMemo } from "react";
import { useGetOrgSupervisionTrainersQuery, type SupervisionTrainer } from "@nexia/shared";
import { slicePage, sortByColumn } from "@/components/organization/orgPortalRoster";
import { filterTrainers } from "@/components/organization/orgSupervisionList";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { orgSupervisionQuery } from "./orgSupervisionScope";
import { useOrgListParams } from "./useOrgListParams";

function readTrainer(trainer: SupervisionTrainer, columnId: string): string | number {
    if (columnId === "apellidos") return trainer.apellidos;
    if (columnId === "active_clients") return trainer.active_clients;
    if (columnId === "upcoming") return trainer.upcoming_sessions_7d;
    if (columnId === "without_next") return trainer.clients_without_next_session;
    if (columnId === "role") return trainer.role;
    return trainer.nombre;
}

export function useOrgTeam() {
    const { activeOrgId, org } = useOrgCompany();
    const { gymId } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const scope = orgSupervisionQuery(activeOrgId ?? 0, gymId);
    const orgId = typeof scope === "number" ? scope : scope.orgId;
    const teamQuery = useGetOrgSupervisionTrainersQuery(
        {
            orgId,
            ...(typeof scope === "object" && scope.gymId != null ? { gymId: scope.gymId } : {}),
            includeWithoutClients: true,
        },
        { skip: !companyReady },
    );
    const list = useOrgListParams();
    const trainers = useMemo(() => teamQuery.data ?? [], [teamQuery.data]);
    const filtered = useMemo(
        () => sortByColumn(filterTrainers(trainers, list.query), list.sort, readTrainer),
        [list.query, list.sort, trainers],
    );
    const page = slicePage(filtered, list.page);

    return {
        trainers: page.rows,
        totalTrainers: trainers.length,
        filteredCount: page.total,
        query: list.query,
        sort: list.sort,
        page: page.page,
        totalPages: page.totalPages,
        setQuery: list.setQuery,
        setSort: list.setSort,
        setPage: list.setPage,
        clear: list.clear,
        error: teamQuery.error,
        onRetry: () => teamQuery.refetch(),
        status: companyReady ? orgQueryStatus(teamQuery) : "loading",
    };
}
