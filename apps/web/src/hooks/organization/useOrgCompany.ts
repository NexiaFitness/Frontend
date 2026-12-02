/**
 * useOrgCompany.ts — Org activa, rol y centros para las pantallas del portal.
 * Contexto: F1-P5b. La guardia ya dejó pasar. Aquí se lee el nombre y si hay
 * más de un centro, que es lo que enseña o esconde la columna de sede.
 * Notas de mantenimiento: showSite solo es verdad cuando el listado de
 * centros ya llegó y tiene más de uno.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useSelector } from "react-redux";
import { selectActiveOrgId, selectOrgRole, useGetMyOrganizationsQuery, useGetOrgGymsQuery } from "@nexia/shared";

export function useOrgCompany() {
    const activeOrgId = useSelector(selectActiveOrgId);
    const orgRole = useSelector(selectOrgRole);
    const orgsQuery = useGetMyOrganizationsQuery();
    const org = orgsQuery.data?.find((item) => item.id === activeOrgId) ?? null;
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const gymsQuery = useGetOrgGymsQuery(activeOrgId ?? 0, { skip: !companyReady });

    return {
        activeOrgId,
        orgRole,
        org,
        orgsQuery,
        gymsQuery,
        showSite: gymsQuery.isSuccess && (gymsQuery.data?.length ?? 0) > 1,
    };
}

export type OrgQueryStatus = "loading" | "error" | "ready";

/** Listo solo cuando todas las lecturas que pinta la pantalla han llegado. */
export function orgQueryStatus(
    primary: { isError: boolean; isSuccess: boolean },
    extra?: { isError: boolean; isSuccess: boolean },
): OrgQueryStatus {
    if (primary.isError || extra?.isError) return "error";
    if (primary.isSuccess && (extra == null || extra.isSuccess)) return "ready";
    return "loading";
}
