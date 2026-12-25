/**
 * AthleteMobileShell.tsx — Layout móvil gym-mode para atleta.
 * Contexto: portal atleta F0, reemplaza sidebar/navbar en < lg.
 * Contratos: DESIGN_MOBILE_FIRST_ATLETA.md §3
 * Reutiliza AppMobileShell; el run oculta la barra inferior.
 * @author Frontend Team
 * @since v6.1.0
 */

import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { DashboardRouteErrorBoundary } from "@/components/errors/DashboardRouteErrorBoundary";
import { useDashboardScrollOnNavigation } from "@/hooks/useDashboardScrollOnNavigation";
import { AppMobileShell } from "@/components/layout/AppMobileShell";
import { AthleteBottomNav } from "./AthleteBottomNav";

const ATHLETE_RUN_PATH = /\/dashboard\/sessions\/\d+\/run\/?$/;

export const AthleteMobileShell: React.FC = () => {
    useDashboardScrollOnNavigation();
    const { pathname } = useLocation();
    const hideBottomNav = ATHLETE_RUN_PATH.test(pathname);

    return (
        <AppMobileShell hideBottomNav={hideBottomNav} bottomNav={<AthleteBottomNav />}>
            <DashboardRouteErrorBoundary>
                <Outlet />
            </DashboardRouteErrorBoundary>
        </AppMobileShell>
    );
};
