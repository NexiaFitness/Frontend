/**
 * AthleteMobileShell.tsx — Layout móvil gym-mode para atleta.
 * Contexto: portal atleta F0, reemplaza sidebar/navbar en < lg.
 * Contratos: DESIGN_MOBILE_FIRST_ATLETA.md §3
 * @author Frontend Team
 * @since v6.1.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Outlet, useLocation } from "react-router-dom";
import { DashboardRouteErrorBoundary } from "@/components/errors/DashboardRouteErrorBoundary";
import { useDashboardScrollOnNavigation } from "@/hooks/useDashboardScrollOnNavigation";
import { DASHBOARD_MAIN_SCROLL_ID } from "@/lib/dashboardScroll";
import { NEXIA_SCROLLBAR } from "@/components/ui/layout/scrollPresentation";
import { AthleteBottomNav } from "./AthleteBottomNav";

const ATHLETE_RUN_PATH = /\/dashboard\/sessions\/\d+\/run\/?$/;

export const AthleteMobileShell: React.FC = () => {
    useDashboardScrollOnNavigation();
    const { pathname } = useLocation();
    const hideBottomNav = ATHLETE_RUN_PATH.test(pathname);

    return (
        <div className="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)]">
            <main
                id={DASHBOARD_MAIN_SCROLL_ID}
                className={cn(
                    "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overflow-anchor-none",
                    NEXIA_SCROLLBAR,
                    !hideBottomNav &&
                        "pb-[calc(var(--athlete-bottom-nav-height,4rem)+var(--pwa-update-banner-height,0px))]",
                )}
            >
                <DashboardRouteErrorBoundary>
                    <Outlet />
                </DashboardRouteErrorBoundary>
            </main>
            {!hideBottomNav ? <AthleteBottomNav /> : null}
        </div>
    );
};
