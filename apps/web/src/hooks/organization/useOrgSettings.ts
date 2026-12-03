/**
 * useOrgSettings.ts — Pestaña, nombre de la empresa y centros visibles.
 * Contexto: F1-P5b. El alta de un centro vive en useOrgGymForm y los datos
 * de la empresa en useOrgCompanyForm.
 * Notas de mantenimiento: la pestaña va en la URL. Empresa es la que se abre
 * si el parámetro no dice centros.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useSearchParams } from "react-router-dom";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";

export type OrgSettingsSection = "empresa" | "centros";

export function readOrgSettingsSection(value: string | null): OrgSettingsSection {
    return value === "centros" ? "centros" : "empresa";
}

export function useOrgSettings() {
    const { org, gymsQuery } = useOrgCompany();
    const [params, setParams] = useSearchParams();
    const companyReady = org != null && org.is_personal === false;
    const section = readOrgSettingsSection(params.get("seccion"));

    const setSection = (next: OrgSettingsSection) => {
        const updated = new URLSearchParams(params);
        if (next === "empresa") updated.delete("seccion");
        else updated.set("seccion", "centros");
        setParams(updated, { replace: true });
    };

    return {
        orgId: org?.id ?? null,
        orgName: org?.name ?? "",
        description: org?.description ?? "",
        billingEmail: org?.billing_email ?? "",
        section,
        setSection,
        gyms: gymsQuery.data ?? [],
        error: gymsQuery.error,
        onRetry: () => {
            void gymsQuery.refetch();
        },
        status: companyReady ? orgQueryStatus(gymsQuery) : "loading",
    };
}
