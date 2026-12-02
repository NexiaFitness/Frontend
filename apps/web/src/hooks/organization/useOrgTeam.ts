/**
 * useOrgTeam.ts — Actividad por entrenador que ya devuelve el backend.
 * Contexto: F1-P5b. Nombre y tres conteos. No hay invitación en esta pantalla.
 * Notas de mantenimiento: el filtro es por nombre, sobre la lista recibida.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useMemo } from "react";
import { useGetOrgTrainerActivityQuery, type OrgTrainerActivityOut } from "@nexia/shared";
import { filterOrgTrainers, slicePage, sortByColumn } from "@/components/organization/orgPortalRoster";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgListParams } from "./useOrgListParams";

function readTrainer(trainer: OrgTrainerActivityOut, columnId: string): string | number {
    if (columnId === "apellidos") return trainer.apellidos;
    if (columnId === "client_count") return trainer.client_count;
    if (columnId === "training_plan_count") return trainer.training_plan_count;
    if (columnId === "standalone_session_count") return trainer.standalone_session_count;
    return trainer.nombre;
}

export function useOrgTeam() {
    const { activeOrgId, org } = useOrgCompany();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const activityQuery = useGetOrgTrainerActivityQuery(activeOrgId ?? 0, { skip: !companyReady });
    const list = useOrgListParams();
    const trainers = useMemo(() => activityQuery.data ?? [], [activityQuery.data]);
    const filtered = useMemo(
        () => sortByColumn(filterOrgTrainers(trainers, list.query), list.sort, readTrainer),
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
        error: activityQuery.error,
        onRetry: () => activityQuery.refetch(),
        status: companyReady ? orgQueryStatus(activityQuery) : "loading",
    };
}
