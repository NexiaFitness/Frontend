/**
 * useOrgHome.ts — Cuatro cifras, cola y equipo de la semana.
 * Contexto: F1-P5b lee /supervision/home y /supervision/trainers.
 * Notas de mantenimiento: un fallo de una lectura no apaga la otra.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useMemo } from "react";
import { useGetOrgSupervisionHomeQuery, useGetOrgSupervisionTrainersQuery } from "@nexia/shared";
import { orderTrainersForHome } from "@/components/organization/orgSupervisionList";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { orgSupervisionQuery } from "./orgSupervisionScope";

export function useOrgHome() {
    const { activeOrgId, org, gymsQuery } = useOrgCompany();
    const { gymId } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const scope = orgSupervisionQuery(activeOrgId ?? 0, gymId);
    const homeQuery = useGetOrgSupervisionHomeQuery(scope, { skip: !companyReady });
    const teamQuery = useGetOrgSupervisionTrainersQuery(
        typeof scope === "number" ? scope : { orgId: scope.orgId, gymId: scope.gymId },
        { skip: !companyReady },
    );
    const trainers = useMemo(() => orderTrainersForHome(teamQuery.data ?? []), [teamQuery.data]);

    return {
        orgName: org?.name ?? "",
        home: homeQuery.data,
        trainers,
        gymCount: gymsQuery.data?.length ?? 0,
        homeError: homeQuery.error,
        teamError: teamQuery.error,
        retryHome: () => homeQuery.refetch(),
        retryTeam: () => teamQuery.refetch(),
        homeStatus: companyReady ? orgQueryStatus(homeQuery) : "loading",
        teamStatus: companyReady ? orgQueryStatus(teamQuery) : "loading",
    };
}
