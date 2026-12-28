/**
 * DashboardShell.tsx — Layout raíz del área dashboard
 *
 * Contexto:
 * - Chrome centralizado: sidebar (desktop) + navbar (admin móvil) + contenido.
 * - Atleta, entrenador y empresa en móvil (< lg): shell con barra inferior.
 * - Admin en móvil sigue con hamburguesa hasta su fase.
 * - Aquí solo se elige el menú de cada rol y tamaño; la página la monta DashboardFrame,
 *   siempre en el mismo sitio, y así no se pierde nada al girar una tablet.
 * - Lee user.role del store. Si la org activa es una empresa y el puesto es
 *   dueño o gerente, el menú pasa a ser el del portal.
 *
 * @author Frontend Team
 * @since v5.0.0 - Nexia Sparkle Flow (Sidebar colapsable Fase 4)
 * @updated 2026-12-10 — N2B org nav; sidebar hover overlay (B1)
 */

import React, { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { useDashboardScrollOnNavigation } from "@/hooks/useDashboardScrollOnNavigation";
import { DASHBOARD_MAIN_SCROLL_PADDING_CLASS } from "@/lib/dashboardScroll";
import { useSelector } from "react-redux";
import { DashboardSidebar } from "./DashboardSidebar";
import { OrgPortalNavView } from "@/components/organization/OrgPortalNavView";
import { showsCompanyPortalChrome } from "@/components/organization/orgPortalAccess";
import { AppNavbar } from "@/components/ui/layout/navbar/AppNavbar";
import { AthleteBottomNav } from "@/components/athlete/AthleteBottomNav";
import { AthletePortalSyncNotice } from "@/components/athlete/execution/AthletePortalSyncNotice";
import { useAthletePortalSessionSync } from "@/hooks/athlete/useAthletePortalSessionSync";
import {
    PlatformMobileBottomNav,
    PlatformMobileHeader,
} from "@/components/dashboard/PlatformMobileChrome";
import { DashboardFrame, type DashboardFrameProps } from "@/components/layout/DashboardFrame";
import {
    APP_MOBILE_SHELL,
    APP_MOBILE_SHELL_MAIN_PLATFORM,
    athleteMobileMainClass,
} from "@/components/layout/appMobileShellPresentation";
import { resolveDashboardNavigation } from "@/config/navigationByRole";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { cn } from "@/lib/utils";
import type { RootState } from "@nexia/shared/store";
import { selectActiveOrgId, selectOrgRole, useGetMyOrganizationsQuery } from "@nexia/shared";
import { USER_ROLES } from "@nexia/shared/utils/roles";

/** El entrenamiento en curso ocupa toda la pantalla: sin barra inferior. */
const ATHLETE_RUN_PATH = /\/dashboard\/sessions\/\d+\/run\/?$/;

export const DashboardShell: React.FC = () => {
    useDashboardScrollOnNavigation();

    const { user, isLoading, error } = useSelector((state: RootState) => state.auth);
    const activeOrgId = useSelector(selectActiveOrgId);
    const orgRole = useSelector(selectOrgRole);
    const isLg = useIsLgViewport();
    const isAthleteMobile = user?.role === USER_ROLES.ATHLETE && !isLg;
    useAthletePortalSessionSync(user?.role === USER_ROLES.ATHLETE);
    const isPlatformMobile = user?.role === USER_ROLES.TRAINER && !isLg;
    const managesCompany =
        user?.role === USER_ROLES.TRAINER && (orgRole === "org_owner" || orgRole === "org_manager");
    const { data: organizations } = useGetMyOrganizationsQuery(undefined, {
        skip: !managesCompany || activeOrgId == null,
    });
    const location = useLocation();
    const activeOrg = organizations?.find((organization) => organization.id === activeOrgId);
    const companyRoute = location.pathname.startsWith("/dashboard/org");
    const companyListPending = managesCompany && activeOrgId != null && organizations == null;
    const activeOrgIsCompany = showsCompanyPortalChrome({
        managesCompany,
        activeOrgIsPersonal: activeOrg == null ? null : activeOrg.is_personal,
        listPendingOnCompanyRoute: companyListPending && companyRoute,
    });
    const nav = resolveDashboardNavigation({
        userRole: user?.role,
        orgRole,
        activeOrgIsCompany,
        hasOwnClients: activeOrg?.has_own_clients === true,
    });
    const menuItems = nav.menuItems.map(({ label, path, section }) => ({ label, path, section }));
    const [sidebarOverlayExpanded, setSidebarOverlayExpanded] = useState(false);

    const onHoverExpand = useCallback(() => setSidebarOverlayExpanded(true), []);
    const onHoverCollapse = useCallback(() => setSidebarOverlayExpanded(false), []);
    const onToggleClick = useCallback(() => setSidebarOverlayExpanded((prev) => !prev), []);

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

    const resolveFrame = (): DashboardFrameProps => {
        if (isAthleteMobile) {
            const hasBottomNav = !ATHLETE_RUN_PATH.test(location.pathname);
            return {
                className: APP_MOBILE_SHELL,
                mainClassName: athleteMobileMainClass(hasBottomNav),
                bottom: hasBottomNav ? <AthleteBottomNav /> : null,
            };
        }

        if (isPlatformMobile) {
            return {
                className: APP_MOBILE_SHELL,
                mainClassName: APP_MOBILE_SHELL_MAIN_PLATFORM,
                top: <PlatformMobileHeader />,
                bottom: <PlatformMobileBottomNav companyChrome={activeOrgIsCompany} />,
            };
        }

        const isCollapsed = !sidebarOverlayExpanded;
        return {
            className: cn(
                "min-h-screen w-full bg-background [--sidebar-width:0]",
                "lg:[--sidebar-width:4rem]"
            ),
            mainClassName: cn(
                "min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overflow-anchor-none px-6 pb-[calc(2rem+var(--pwa-update-banner-height,0px))] pt-7",
                DASHBOARD_MAIN_SCROLL_PADDING_CLASS,
                "h-[calc(100vh-theme(space.navbar-dashboard-mobile))] lg:h-[calc(100vh-theme(space.navbar-dashboard-desktop))]",
                "lg:ml-sidebar-collapsed",
                user?.role === USER_ROLES.ATHLETE && "lg:px-8"
            ),
            top: (
                <>
                    <AppNavbar
                        variant="dashboard"
                        menuItems={activeOrgIsCompany ? [] : menuItems}
                        footerSubtitle={nav.footerSubtitle}
                        orgPortalNavigation={
                            activeOrgIsCompany ? (
                                <OrgPortalNavView surface="drawer" isCollapsed={false} />
                            ) : undefined
                        }
                    />

                    <DashboardSidebar
                        menuItems={nav.menuItems}
                        headerTitle={nav.headerTitle}
                        footerSubtitle={nav.footerSubtitle}
                        isCollapsed={isCollapsed}
                        onHoverExpand={onHoverExpand}
                        onHoverCollapse={onHoverCollapse}
                        onToggleClick={onToggleClick}
                        sidebarContext={activeOrgIsCompany ? "org" : undefined}
                        orgPortalNavigation={
                            activeOrgIsCompany ? (
                                <OrgPortalNavView surface="sidebar" isCollapsed={isCollapsed} />
                            ) : undefined
                        }
                    />
                </>
            ),
        };
    };

    return (
        <>
            {authOverlay}
            {user?.role === USER_ROLES.ATHLETE ? <AthletePortalSyncNotice /> : null}
            <DashboardFrame {...resolveFrame()} />
        </>
    );
};
