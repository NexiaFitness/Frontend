/**
 * useOrgPortalNavModel.ts — Estado y reglas del árbol lateral portal empresa (N2B).
 *
 * Contexto: modos empresa | centro; matching estricto de ruta; acceso a shell empresa.
 * Notas de mantenimiento: reglas de modo en funciones puras (tests sin render).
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
import {
    orgCompanyCentersPath,
    orgCompanyClientsPath,
    orgCompanyHomePath,
    orgCompanyTeamPath,
    orgCompanyStatisticsPath,
    orgCenterClientPath,
    orgCenterClientsPath,
    orgCenterHomePath,
    orgCenterTeamPath,
    orgCenterStatisticsPath,
    parseOrgCenterGymId,
} from "@/components/organization/orgPortalPaths";
import { useOrgCompany } from "./useOrgCompany";

export type OrgNavShellMode = "company" | "center";
export type OrgPortalNavSection = "home" | "clients" | "team" | "statistics";

export function navShellModeFromPathname(pathname: string): OrgNavShellMode {
    return parseOrgCenterGymId(pathname) != null ? "center" : "company";
}

/** Dueño o acceso a toda la empresa vía API (admin de la org). */
export function hasCompanyWideAccess(orgRole: OrgRole | null, accessAllGyms: boolean): boolean {
    if (orgRole === "org_owner") return true;
    return accessAllGyms === true;
}

/**
 * Puede ver el shell empresa (Volver, rutas /dashboard/org/*).
 * Responsable con un solo centro visible: false (modo solo centro).
 */
export function canAccessCompanyShell(input: {
    orgRole: OrgRole | null;
    accessAllGyms: boolean;
    visibleGymCount: number;
}): boolean {
    if (hasCompanyWideAccess(input.orgRole, input.accessAllGyms)) return true;
    return input.visibleGymCount >= 2;
}

/** Rita: un gym visible y sin alcance empresa. */
export function isCenterOnlyAccount(input: {
    orgRole: OrgRole | null;
    accessAllGyms: boolean;
    visibleGymCount: number;
}): boolean {
    return !canAccessCompanyShell(input) && input.visibleGymCount === 1;
}

export function companyPathForSection(section: OrgPortalNavSection): string {
    if (section === "clients") return orgCompanyClientsPath();
    if (section === "team") return orgCompanyTeamPath();
    if (section === "statistics") return orgCompanyStatisticsPath();
    return orgCompanyHomePath();
}

export function centerPathForSection(gymId: number, section: OrgPortalNavSection): string {
    if (section === "clients") return orgCenterClientsPath(gymId);
    if (section === "team") return orgCenterTeamPath(gymId);
    if (section === "statistics") return orgCenterStatisticsPath(gymId);
    return orgCenterHomePath(gymId);
}

function pathSection(pathname: string): OrgPortalNavSection {
    if (pathname.includes("/clients")) return "clients";
    if (pathname.includes("/team")) return "team";
    if (pathname.includes("/estadisticas")) return "statistics";
    return "home";
}

export function resolveCenterOnlyRedirectPathname(
    pathname: string,
    visibleGymId: number | null,
    account: { orgRole: OrgRole | null; accessAllGyms: boolean; visibleGymCount: number },
): string | null {
    if (visibleGymId == null) return null;
    if (!isCenterOnlyAccount(account)) return null;
    if (parseOrgCenterGymId(pathname) != null) return null;
    if (!pathname.startsWith("/dashboard/org")) return null;
    if (pathname.startsWith("/dashboard/org/settings")) return null;
    const client = /\/clients\/(\d+)\/?$/.exec(pathname);
    if (client != null) return orgCenterClientPath(visibleGymId, Number(client[1]));
    return centerPathForSection(visibleGymId, pathSection(pathname));
}

export function isOrgCompanyNavItemActive(
    pathname: string,
    section: OrgPortalNavSection,
): boolean {
    if (navShellModeFromPathname(pathname) !== "company") return false;
    const path = companyPathForSection(section);
    if (section === "home") {
        return pathname === path || pathname === `${path}/`;
    }
    return pathname === path || pathname.startsWith(`${path}/`);
}

export function isOrgCentersGroupActive(pathname: string): boolean {
    if (navShellModeFromPathname(pathname) !== "company") return false;
    const path = orgCompanyCentersPath();
    return pathname === path || pathname === `${path}/`;
}

/** @deprecated Use isOrgCompanyNavItemActive */
export function isOrgCompanyLinkActive(pathname: string, path: string): boolean {
    if (path === orgCompanyHomePath()) {
        return isOrgCompanyNavItemActive(pathname, "home");
    }
    if (path === orgCompanyClientsPath()) {
        return isOrgCompanyNavItemActive(pathname, "clients");
    }
    if (path === orgCompanyTeamPath()) {
        return isOrgCompanyNavItemActive(pathname, "team");
    }
    if (path === orgCompanyStatisticsPath()) {
        return isOrgCompanyNavItemActive(pathname, "statistics");
    }
    return pathname === path || (pathname.startsWith(`${path}/`) && !pathname.includes("/centros/"));
}

export function isOrgCenterNavItemActive(
    pathname: string,
    gymId: number,
    section: OrgPortalNavSection,
): boolean {
    if (parseOrgCenterGymId(pathname) !== gymId) return false;
    const path = centerPathForSection(gymId, section);
    if (section === "home") {
        return pathname === path || pathname === `${path}/`;
    }
    return pathname === path || pathname.startsWith(`${path}/`);
}

/** @deprecated Use isOrgCenterNavItemActive */
export function isOrgCenterLinkActive(pathname: string, path: string): boolean {
    const gymId = parseOrgCenterGymId(path);
    if (gymId == null) return false;
    if (path.includes("/clients")) return isOrgCenterNavItemActive(pathname, gymId, "clients");
    if (path.includes("/team")) return isOrgCenterNavItemActive(pathname, gymId, "team");
    if (path.includes("/estadisticas")) return isOrgCenterNavItemActive(pathname, gymId, "statistics");
    return isOrgCenterNavItemActive(pathname, gymId, "home");
}

export function showCentersDisclosure(visibleGymCount: number): boolean {
    return visibleGymCount >= 2;
}

export function useOrgPortalNavModel() {
    const { pathname } = useLocation();
    const orgRole = useSelector(selectOrgRole) as OrgRole | null;
    const { org, gymsQuery } = useOrgCompany();
    const gyms = gymsQuery.data ?? [];
    const visibleGymCount = gyms.length;
    const accessAllGyms = org?.access_all_gyms === true;
    const activeGymId = parseOrgCenterGymId(pathname);
    const shellMode = navShellModeFromPathname(pathname);
    const activeGym = gyms.find((g) => g.id === activeGymId) ?? null;

    const access = useMemo(
        () => ({ orgRole, accessAllGyms, visibleGymCount }),
        [orgRole, accessAllGyms, visibleGymCount],
    );

    const [centersGroupOpen, setCentersGroupOpen] = useState(false);
    const [centersFlyoutOpen, setCentersFlyoutOpen] = useState(false);

    useEffect(() => {
        if (shellMode === "center") {
            setCentersFlyoutOpen(false);
        }
    }, [shellMode]);

    const showCentersGroup = showCentersDisclosure(visibleGymCount);
    const showSettings = shellMode === "company" && orgRole === "org_owner";
    const showOwnWork = org?.has_own_clients === true && shellMode === "company";
    const showBackToCompany = shellMode === "center" && canAccessCompanyShell(access);

    const companyLinks: NavigationItem[] = ORG_PORTAL_MENU;
    const ownWorkLinks: NavigationItem[] = useMemo(
        () => (showOwnWork ? ORG_OWN_WORK : []),
        [showOwnWork],
    );
    const settingsItem: NavigationItem | null = showSettings ? ORG_PORTAL_SETTINGS : null;

    return {
        pathname,
        shellMode,
        orgName: org?.name ?? "",
        gyms,
        visibleGymCount,
        accessAllGyms,
        activeGymId,
        activeGymName: activeGym?.name ?? "",
        centersGroupOpen,
        setCentersGroupOpen,
        centersFlyoutOpen,
        setCentersFlyoutOpen,
        showCentersGroup,
        showBackToCompany,
        canAccessCompanyShell: canAccessCompanyShell(access),
        isCenterOnlyAccount: isCenterOnlyAccount(access),
        companyLinks,
        ownWorkLinks,
        settingsItem,
    };
}