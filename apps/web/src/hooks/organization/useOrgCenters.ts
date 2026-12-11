/**
 * useOrgCenters.ts — Tabla comparativa GET /supervision/centers.
 */

import { useSelector } from "react-redux";
import { useGetOrgSupervisionCentersQuery, selectOrgRole, type OrgRole } from "@nexia/shared";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgPortalNavModel } from "./useOrgPortalNavModel";

export function useOrgCenters() {
    const { activeOrgId, org } = useOrgCompany();
    const nav = useOrgPortalNavModel();
    const orgRole = useSelector(selectOrgRole) as OrgRole | null;
    const companyReady =
        activeOrgId != null && org != null && org.is_personal === false && nav.canAccessCompanyShell;
    const query = useGetOrgSupervisionCentersQuery(activeOrgId ?? 0, { skip: !companyReady });

    return {
        centers: query.data,
        status: companyReady ? orgQueryStatus(query) : ("loading" as const),
        error: query.error,
        retry: () => query.refetch(),
        orgRole,
        companyReady,
    };
}