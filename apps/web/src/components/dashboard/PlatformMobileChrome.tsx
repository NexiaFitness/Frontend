/**
 * PlatformMobileChrome.tsx — Cabecera y barra inferior de entrenador y empresa bajo lg.
 * Contexto: barra inferior + Más; el selector de espacio sigue en cabecera, a mano.
 * Notas de mantenimiento: admin sigue con navbar y drawer. Solo son piezas del menú: el contenido
 * lo monta DashboardFrame, para que la página no se desmonte al cruzar lg.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { OrgRole } from "@nexia/shared";
import { selectOrgRole } from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import { AppBottomNav } from "@/components/layout/AppBottomNav";
import { AppMoreSheet } from "@/components/layout/AppMoreSheet";
import { APP_MOBILE_SHELL_HEADER } from "@/components/layout/appMobileShellPresentation";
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

export interface PlatformMobileBottomNavProps {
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

export const PlatformMobileHeader: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);

    return (
        <header className={APP_MOBILE_SHELL_HEADER}>
            <NexiaGlassAccentRim />
            <NavbarUserBlock user={user} />
            <TrainerGlobalInboxBell />
        </header>
    );
};

const PlatformMobileNav: React.FC<{ nav: PlatformMobileNavModel }> = ({ nav }) => {
    const { pathname } = useLocation();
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
    );
};

const TrainerMobileBottomNav: React.FC = () => {
    const nav = useMemo(() => resolveTrainerMobileNav(), []);
    return <PlatformMobileNav nav={nav} />;
};

const OrgMobileBottomNav: React.FC = () => {
    const nav = useOrgMobileNavModel();
    return <PlatformMobileNav nav={nav} />;
};

export const PlatformMobileBottomNav: React.FC<PlatformMobileBottomNavProps> = ({ companyChrome }) =>
    companyChrome ? <OrgMobileBottomNav /> : <TrainerMobileBottomNav />;
