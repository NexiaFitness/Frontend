/**
 * useOrgClientHistory.ts — Lectura de la ficha cliente empresa (F5).
 */

import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useGetOrgClientHistoryQuery } from "@nexia/shared";
import { orgPortalPathForSection } from "@/components/organization/orgPortalPaths";
import { useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import type { OrgQueryStatus } from "./useOrgCompany";

function readStatus(ready: boolean, query: { isError: boolean; isSuccess: boolean }): OrgQueryStatus {
    if (!ready) return "loading";
    if (query.isError) return "error";
    if (query.isSuccess) return "ready";
    return "loading";
}

export function useOrgClientHistory() {
    const { clientId: rawId } = useParams();
    const clientId = Number(rawId);
    const validId = Number.isInteger(clientId) && clientId > 0;
    const { activeOrgId, org, showSite: manyCenters } = useOrgCompany();
    const { gymId } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const historyQuery = useGetOrgClientHistoryQuery(
        { orgId: activeOrgId ?? 0, clientId },
        { skip: !companyReady || !validId },
    );
    const backHref = useMemo(
        () => orgPortalPathForSection("clients", gymId),
        [gymId],
    );
    return {
        clientId,
        validId,
        activeOrgId,
        history: historyQuery.data ?? null,
        backHref,
        showSite: gymId == null,
        /** Con un solo centro no hay adónde ir. */
        canMove: manyCenters,
        status: readStatus(companyReady && validId, historyQuery),
        error: historyQuery.error,
        onRetry: () => void historyQuery.refetch(),
    };
}