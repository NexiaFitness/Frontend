/**
 * DashboardShell.tsx — Layout raíz del área dashboard
 *
 * Contexto:
 * - Chrome centralizado: sidebar (desktop) + navbar (móvil) + Outlet.
 * - Atleta en móvil (< lg): AthleteMobileShell con bottom nav (portal atleta F0).
 * - Lee user.role del store. Si la org activa es una empresa y el puesto es
 *   dueño o gerente, el menú pasa a ser el del portal.
 *
 * @author Frontend Team
 * @since v5.0.0 - Nexia Sparkle Flow (Sidebar colapsable Fase 4)
 * @updated v6.1.0 - AthleteMobileShell en móvil
 */

import React, { useCallback, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { DashboardRouteErrorBoundary } from "@/components/errors/DashboardRouteErrorBoundary";
import { useDashboardScrollOnNavigation } from "@/hooks/useDashboardScrollOnNavigation";
import {
  DASHBOARD_MAIN_SCROLL_ID,
  DASHBOARD_MAIN_SCROLL_PADDING_CLASS,
} from "@/lib/dashboardScroll";
import { useSelector } from "react-redux";
import { DashboardSidebar } from "./DashboardSidebar";
import { OrgCenterSelector } from "@/components/organization/OrgCenterSelector";
import { OrgContextSelector } from "@/components/organization/OrgContextSelector";
import { mapOrgNavPath, parseOrgCenterGymId } from "@/components/organization/orgPortalPaths";
import { AppNavbar } from "@/components/ui/layout/navbar/AppNavbar";
import { AthleteMobileShell } from "@/components/athlete/AthleteMobileShell";
import { resolveDashboardNavigation } from "@/config/navigationByRole";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { cn } from "@/lib/utils";
import type { RootState } from "@nexia/shared/store";
import { selectActiveOrgId, selectOrgRole, useGetMyOrganizationsQuery } from "@nexia/shared";
import { USER_ROLES } from "@nexia/shared/utils/roles";

export const DashboardShell: React.FC = () => {
    useDashboardScrollOnNavigation();

    const { user, isLoading, error } = useSelector((state: RootState) => state.auth);
    const activeOrgId = useSelector(selectActiveOrgId);
    const orgRole = useSelector(selectOrgRole);
    const isLg = useIsLgViewport();
    const isAthleteMobile = user?.role === USER_ROLES.ATHLETE && !isLg;
    const managesCompany =
        user?.role === USER_ROLES.TRAINER && (orgRole === "org_owner" || orgRole === "org_manager");
    const { data: organizations } = useGetMyOrganizationsQuery(undefined, {
        skip: !managesCompany || activeOrgId == null,
    });
    const location = useLocation();
    const activeOrg = organizations?.find((organization) => organization.id === activeOrgId);
    const companyRoute = location.pathname.startsWith("/dashboard/org");
    const centerGymId = parseOrgCenterGymId(location.pathname);
    const companyListPending = managesCompany && activeOrgId != null && organizations == null;
    const activeOrgIsCompany =
        (activeOrg != null && activeOrg.is_personal === false) ||
        (companyListPending && companyRoute);
    const nav = resolveDashboardNavigation({
        userRole: user?.role,
        orgRole,
        activeOrgIsCompany,
        hasOwnClients: activeOrg?.has_own_clients === true,
    });
    const scopedNavItems = nav.menuItems.map((item) => ({
        ...item,
        path: mapOrgNavPath(item.path, centerGymId),
    }));
    const menuItems = scopedNavItems.map(({ label, path, section }) => ({ label, path, section }));
    const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
    const [contextPinned, setContextPinned] = useState(false);
    const [centerPinned, setCenterPinned] = useState(false);

    const onHoverExpand = useCallback(() => setSidebarCollapsed(false), []);
    const onHoverCollapse = useCallback(() => {
        if (!contextPinned && !centerPinned) setSidebarCollapsed(true);
    }, [contextPinned, centerPinned]);
    const pinContext = useCallback((pinned: boolean) => {
        setContextPinned(pinned);
        if (pinned) setSidebarCollapsed(false);
    }, []);
    const pinCenter = useCallback((pinned: boolean) => {
        setCenterPinned(pinned);
        if (pinned) setSidebarCollapsed(false);
    }, []);
    const onToggleClick = useCallback(() => setSidebarCollapsed((prev) => !prev), []);

    const authOverlay = (
        <>
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-2xl">
                        <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                        <p className="font-medium text-foreground">Cerrando sesión...</p>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Procesando logout de forma segura
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <div className="fixed top-4 right-4 z-50 rounded-lg border border-destructive bg-destructive/10 p-4 shadow-lg">
                    <p className="text-sm font-medium text-destructive">Error durante logout</p>
                    <p className="mt-1 text-xs text-destructive/90">{error}</p>
                </div>
            )}
        </>
    );

    if (isAthleteMobile) {
        return (
            <>
                {authOverlay}
                <AthleteMobileShell />
            </>
        );
    }

    return (
        <div
            className={cn(
                "min-h-screen w-full bg-background [--sidebar-width:0]",
                sidebarCollapsed ? "lg:[--sidebar-width:4rem]" : "lg:[--sidebar-width:13.75rem]"
            )}
        >
            {authOverlay}

            <AppNavbar
                variant="dashboard"
                menuItems={menuItems}
                footerSubtitle={nav.footerSubtitle}
                contextMenu={(close) => (
                    <OrgContextSelector compact={false} onSettled={close} />
                )}
            />

            <DashboardSidebar
                menuItems={scopedNavItems}
                headerTitle={nav.headerTitle}
                footerSubtitle={nav.footerSubtitle}
                isCollapsed={sidebarCollapsed}
                onHoverExpand={onHoverExpand}
                onHoverCollapse={onHoverCollapse}
                onToggleClick={onToggleClick}
                sidebarContext={activeOrgIsCompany ? "org" : undefined}
                contextControl={
                    activeOrgIsCompany ? (
                        <div className="flex flex-col gap-1">
                            <OrgContextSelector compact={sidebarCollapsed} onPinnedChange={pinContext} />
                            <OrgCenterSelector compact={sidebarCollapsed} onPinnedChange={pinCenter} />
                        </div>
                    ) : (
                        <OrgContextSelector compact={sidebarCollapsed} onPinnedChange={pinContext} />
                    )
                }
            />

            <main
                id={DASHBOARD_MAIN_SCROLL_ID}
                className={cn(
                    "min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overflow-anchor-none px-6 pb-8 pt-7 transition-all duration-200 ease-in-out",
                    DASHBOARD_MAIN_SCROLL_PADDING_CLASS,
                    "h-[calc(100vh-theme(space.navbar-dashboard-mobile))] lg:h-[calc(100vh-theme(space.navbar-dashboard-desktop))]",
                    sidebarCollapsed ? "lg:ml-sidebar-collapsed" : "lg:ml-sidebar-expanded",
                    user?.role === USER_ROLES.ATHLETE && "lg:px-8"
                )}
            >
                <DashboardRouteErrorBoundary>
                    <Outlet />
                </DashboardRouteErrorBoundary>
            </main>
        </div>
    );
};
