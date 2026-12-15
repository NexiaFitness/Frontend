/**
 * useOrgWindow.ts — La ventana cerrada del ámbito que está en la ruta.
 */

import { useGetOrgSupervisionWindowQuery } from "@nexia/shared";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";

export function useOrgWindow() {
    const { activeOrgId, org } = useOrgCompany();
    const { gymId, isCenterScope } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const query = useGetOrgSupervisionWindowQuery(
        { orgId: activeOrgId ?? 0, ...(gymId != null ? { gymId } : {}) },
        { skip: !companyReady },
    );
    return {
        row: query.data,
        status: companyReady ? orgQueryStatus(query) : "loading",
        error: query.error,
        retry: () => query.refetch(),
        companyWide: !isCenterScope,
    };
}
