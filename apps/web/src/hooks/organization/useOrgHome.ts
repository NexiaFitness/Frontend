/**
 * useOrgHome.ts — Las cinco cifras del dashboard de la empresa.
 * Contexto: F1-P5b. Lee GET /organizations/{id}/dashboard. No inventa la cola.
 * Notas de mantenimiento: sin org de empresa confirmada, la consulta no sale.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useGetOrgDashboardQuery } from "@nexia/shared";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";

export function useOrgHome() {
    const { activeOrgId, org } = useOrgCompany();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const query = useGetOrgDashboardQuery(activeOrgId ?? 0, { skip: !companyReady });

    return {
        orgName: org?.name ?? "",
        metrics: query.data,
        error: query.error,
        onRetry: () => query.refetch(),
        status: companyReady ? orgQueryStatus(query) : "loading",
    };
}
