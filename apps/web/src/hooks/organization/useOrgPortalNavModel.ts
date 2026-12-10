/**
 * useOrgPortalNavModel.ts — Estado y reglas del árbol lateral portal empresa.
 *
 * Contexto: N2. Deriva centro activo de la ruta; grupo Centros manual + sync ruta.
 * Notas de mantenimiento: sin persistencia en storage.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { OrgRole } from "@nexia/shared";
import { selectOrgRole } from "@nexia/shared";
import {
    ORG_OWN_WORK,
    ORG_PORTAL_MENU,
    ORG_PORTAL_SETTINGS,
    type NavigationItem,
} from "@/config/navigationByRole";
import { parseOrgCenterGymId } from "@/components/organization/orgPortalPaths";
import { useOrgCompany } from "./useOrgCompany";

export function isOrgCompanyLinkActive(pathname: string, path: string): boolean {
    if (path === "/dashboard/org") {
        return pathname === "/dashboard/org" || pathname === "/dashboard/org/";
    }
    return pathname === path || (pathname.startsWith(`${path}/`) && !pathname.includes("/centros/"));
}

export function isOrgCenterLinkActive(pathname: string, path: string): boolean {
    return pathname === path || pathname.startsWith(`${path}/`);
}

export function useOrgPortalNavModel() {
    const { pathname } = useLocation();
    const orgRole = useSelector(selectOrgRole) as OrgRole | null;
    const { org, gymsQuery } = useOrgCompany();
    const activeGymId = parseOrgCenterGymId(pathname);
    const gyms = gymsQuery.data ?? [];
    const [centersGroupOpen, setCentersGroupOpen] = useState(activeGymId != null);
    const [centersFlyoutOpen, setCentersFlyoutOpen] = useState(false);

    useEffect(() => {
        if (activeGymId != null) setCentersGroupOpen(true);
    }, [activeGymId]);

    const showCentersGroup = gyms.length >= 2;
    const showSettings = orgRole === "org_owner";
    const showOwnWork = org?.has_own_clients === true;

    const companyLinks: NavigationItem[] = ORG_PORTAL_MENU;
    const ownWorkLinks: NavigationItem[] = useMemo(
        () => (showOwnWork ? ORG_OWN_WORK : []),
        [showOwnWork],
    );
    const settingsItem: NavigationItem | null = showSettings ? ORG_PORTAL_SETTINGS : null;

    return {
        pathname,
        orgName: org?.name ?? "",
        gyms,
        activeGymId,
        centersGroupOpen,
        setCentersGroupOpen,
        centersFlyoutOpen,
        setCentersFlyoutOpen,
        showCentersGroup,
        companyLinks,
        ownWorkLinks,
        settingsItem,
    };
}