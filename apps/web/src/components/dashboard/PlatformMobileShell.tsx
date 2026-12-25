/**
 * PlatformMobileShell.tsx — Shell móvil de entrenador y empresa bajo lg.
 * Contexto: barra inferior + Más; el selector de espacio sigue en cabecera, a mano.
 * Notas de mantenimiento: admin sigue con navbar y drawer. Escritorio no monta este shell.
 * El contenido de cada vista no se reescribe aquí.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React, { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { OrgRole } from "@nexia/shared";
import { selectOrgRole } from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import { DashboardRouteErrorBoundary } from "@/components/errors/DashboardRouteErrorBoundary";
import { AppBottomNav } from "@/components/layout/AppBottomNav";
import { AppMobileShell } from "@/components/layout/AppMobileShell";
import { AppMoreSheet } from "@/components/layout/AppMoreSheet";
import {
    APP_MOBILE_SHELL_HEADER,
    APP_MOBILE_SHELL_MAIN_PLATFORM,
} from "@/components/layout/appMobileShellPresentation";
import { NavbarUserBlock } from "@/components/ui/layout/navbar/NavbarUserBlock";
import { TrainerGlobalInboxBell } from "@/components/dashboard/trainer/TrainerGlobalInboxBell";
import { InstallPromptSheet } from "@/components/athlete/pwa";
import { usePwaInstallPrompt } from "@/hooks/athlete/usePwaInstallPrompt";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    isPlatformMorePathActive,
    isTrainerSessionsPath,
    resolveOrgMobileNav,
    resolveTrainerMobileNav,
    type PlatformMobileNavModel,
} from "@/config/platformMobileNav";
import { useOrgPortalNavModel } from "@/hooks/organization/useOrgPortalNavModel";

export interface PlatformMobileShellProps {
    companyChrome: boolean;
}

function useOrgMobileNavModel(): PlatformMobileNavModel {
    const model = useOrgPortalNavModel();
    const orgRole = useSelector(selectOrgRole) as OrgRole | null;
    return useMemo(
        () =>
            resolveOrgMobileNav({
                gymId: model.shellMode === "center" ? model.activeGymId : null,
                orgRole,
                showCenters: model.showCentersGroup,
                showOwnWork: model.ownWorkLinks.length > 0,
                showBackToCompany: model.showBackToCompany,
            }),
        [model, orgRole],
    );
}

const PlatformMobileChrome: React.FC<{ nav: PlatformMobileNavModel }> = ({ nav }) => {
    const { pathname } = useLocation();
    const { user } = useSelector((state: RootState) => state.auth);
    const [moreOpen, setMoreOpen] = useState(false);
    const [installRequested, setInstallRequested] = useState(false);
    const moreActive = isPlatformMorePathActive(pathname, nav.more);
    const install = usePwaInstallPrompt({
        suppressAutoOpen: true,
        isBlockingOverlayOpen: moreOpen,
    });

    useEffect(() => {
        if (moreOpen || !installRequested) return;
        setInstallRequested(false);
        install.openSheet();
    }, [install, installRequested, moreOpen]);

    useEffect(() => {
        setMoreOpen(false);
    }, [pathname]);
    const primary = nav.primary.map((item) =>
        item.to === "/dashboard/sessions"
            ? {
                  ...item,
                  isActive: (path: string, routerActive: boolean) =>
                      routerActive || isTrainerSessionsPath(path),
              }
            : item,
    );

    return (
        <AppMobileShell
            mainClassName={APP_MOBILE_SHELL_MAIN_PLATFORM}
            header={
                <header className={APP_MOBILE_SHELL_HEADER}>
                    <NexiaGlassAccentRim />
                    <NavbarUserBlock user={user} />
                    <TrainerGlobalInboxBell />
                </header>
            }
            bottomNav={
                <>
                    <AppBottomNav
                        items={primary}
                        ariaLabel={nav.ariaLabel}
                        touch="platform"
                        more={{
                            label: "Más",
                            active: moreActive,
                            expanded: moreOpen,
                            onOpen: () => setMoreOpen(true),
                        }}
                    />
                    <AppMoreSheet
                        isOpen={moreOpen}
                        onClose={() => setMoreOpen(false)}
                        items={nav.more}
                        pathname={pathname}
                        onInstallApp={
                            install.isActive
                                ? () => {
                                      setInstallRequested(true);
                                      setMoreOpen(false);
                                  }
                                : undefined
                        }
                    />
                    <InstallPromptSheet
                        isOpen={install.isSheetOpen}
                        onClose={install.closeSheet}
                        platform={install.platform}
                        onInstall={install.promptInstall}
                    />
                </>
            }
        >
            <DashboardRouteErrorBoundary>
                <Outlet />
            </DashboardRouteErrorBoundary>
        </AppMobileShell>
    );
};

const TrainerPlatformMobileShell: React.FC = () => {
    const nav = useMemo(() => resolveTrainerMobileNav(), []);
    return <PlatformMobileChrome nav={nav} />;
};

const OrgPlatformMobileShell: React.FC = () => {
    const nav = useOrgMobileNavModel();
    return <PlatformMobileChrome nav={nav} />;
};

export const PlatformMobileShell: React.FC<PlatformMobileShellProps> = ({ companyChrome }) => {
    if (companyChrome) {
        return <OrgPlatformMobileShell />;
    }
    return <TrainerPlatformMobileShell />;
};
