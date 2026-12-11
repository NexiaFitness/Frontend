/**
 * useOrgHome.ts — Cuatro cifras, cola y equipo de la semana.
 * Contexto: F1-P5b lee /supervision/home y /supervision/trainers.
 * Notas de mantenimiento: un fallo de una lectura no apaga la otra.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useMemo } from "react";
import {
    useGetOrgSupervisionCentersQuery,
    useGetOrgSupervisionHomeQuery,
    useGetOrgSupervisionTrainersQuery,
} from "@nexia/shared";
import { orderTrainersForHome } from "@/components/organization/orgSupervisionList";
import { shouldShowHomeCentersBlock } from "@/components/organization/orgHomeCentersModel";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { useOrgPortalNavModel } from "./useOrgPortalNavModel";
import { orgSupervisionQuery } from "./orgSupervisionScope";

export function useOrgHome() {
    const { activeOrgId, org, gymsQuery } = useOrgCompany();
    const { gymId, isCenterScope } = useOrgCenterRoute();
    const nav = useOrgPortalNavModel();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const visibleGymCount = gymsQuery.data?.length ?? 0;
    const showHomeCenters = shouldShowHomeCentersBlock(
        visibleGymCount,
        isCenterScope,
        nav.canAccessCompanyShell,
    );
    const scope = orgSupervisionQuery(activeOrgId ?? 0, gymId);
    const homeQuery = useGetOrgSupervisionHomeQuery(scope, { skip: !companyReady });
    const teamQuery = useGetOrgSupervisionTrainersQuery(
        typeof scope === "number" ? scope : { orgId: scope.orgId, gymId: scope.gymId },
        { skip: !companyReady },
    );
    const trainers = useMemo(() => orderTrainersForHome(teamQuery.data ?? []), [teamQuery.data]);
    const centersQuery = useGetOrgSupervisionCentersQuery(activeOrgId ?? 0, {
        skip: !companyReady || !showHomeCenters,
    });

    return {
        orgName: org?.name ?? "",
        home: homeQuery.data,
        trainers,
        gymCount: visibleGymCount,
        showHomeCenters,
        centerRows: centersQuery.data?.rows ?? [],
        centersStatus: showHomeCenters && companyReady ? orgQueryStatus(centersQuery) : "ready",
        centersError: centersQuery.error,
        retryCenters: () => centersQuery.refetch(),
        homeError: homeQuery.error,
        teamError: teamQuery.error,
        retryHome: () => homeQuery.refetch(),
        retryTeam: () => teamQuery.refetch(),
        homeStatus: companyReady ? orgQueryStatus(homeQuery) : "loading",
        teamStatus: companyReady ? orgQueryStatus(teamQuery) : "loading",
    };
}
