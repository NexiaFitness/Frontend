/**
 * OrgPortalCenterOnlyRedirect.tsx — Entrada por defecto al único centro visible (N2B).
 *
 * Contexto: cuentas center-only (Rita) no usan shell empresa.
 * Notas de mantenimiento: no redirige Ajustes ni rutas ya en /centros/. Conserva al cliente y
 * los filtros: un enlace que comparte el dueño abre lo mismo.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { OrgRole } from "@nexia/shared";
import { selectOrgRole } from "@nexia/shared";
import { resolveCenterOnlyRedirectPathname } from "@/hooks/organization/useOrgPortalNavModel";
import { useOrgCompany } from "@/hooks/organization/useOrgCompany";

export const OrgPortalCenterOnlyRedirect: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const location = useLocation();
    const orgRole = useSelector(selectOrgRole) as OrgRole | null;
    const { org, gymsQuery } = useOrgCompany();

    if (gymsQuery.isLoading || gymsQuery.data == null || org == null) {
        return children;
    }

    const visibleGymId = gymsQuery.data.length === 1 ? gymsQuery.data[0]?.id ?? null : null;
    const target = resolveCenterOnlyRedirectPathname(location.pathname, visibleGymId, {
        orgRole,
        accessAllGyms: org.access_all_gyms === true,
        visibleGymCount: gymsQuery.data.length,
    });

    if (target != null && target !== location.pathname) {
        return <Navigate to={{ pathname: target, search: location.search }} replace />;
    }

    return children;
};