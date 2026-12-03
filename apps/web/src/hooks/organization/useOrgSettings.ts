/**
 * useOrgSettings.ts — Nombre de la empresa y centros visibles.
 * Contexto: F1-P5b. El alta y la edición viven en useOrgGymForm.
 * Notas de mantenimiento: los centros salen de useOrgCompany, la misma lectura
 * que decide la columna de sede en Clientes.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";

export function useOrgSettings() {
    const { org, gymsQuery } = useOrgCompany();
    const companyReady = org != null && org.is_personal === false;

    return {
        orgName: org?.name ?? "",
        gyms: gymsQuery.data ?? [],
        error: gymsQuery.error,
        onRetry: () => gymsQuery.refetch(),
        status: companyReady ? orgQueryStatus(gymsQuery) : "loading",
    };
}
