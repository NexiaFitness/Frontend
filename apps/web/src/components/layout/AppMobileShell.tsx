/**
 * AppMobileShell.tsx — Shell móvil común: cabecera opcional, scroll y barra inferior.
 * Contexto: sustituye navbar + hamburguesa bajo lg. El escritorio no usa este layout.
 * Notas de mantenimiento: el padding inferior reserva la barra medida y el aviso PWA.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import { cn } from "@/lib/utils";
import { NEXIA_SCROLLBAR } from "@/components/ui/layout/scrollPresentation";
import { DASHBOARD_MAIN_SCROLL_ID } from "@/lib/dashboardScroll";
import {
    APP_MOBILE_SHELL,
    APP_MOBILE_SHELL_MAIN_BASE,
} from "./appMobileShellPresentation";

export interface AppMobileShellProps {
    header?: React.ReactNode;
    bottomNav?: React.ReactNode;
    hideBottomNav?: boolean;
    mainClassName?: string;
    children: React.ReactNode;
}

export const AppMobileShell: React.FC<AppMobileShellProps> = ({
    header,
    bottomNav,
    hideBottomNav = false,
    mainClassName,
    children,
}) => {
    const showNav = !hideBottomNav && bottomNav != null;

    return (
        <div className={APP_MOBILE_SHELL}>
            {header}
            <main
                id={DASHBOARD_MAIN_SCROLL_ID}
                className={cn(
                    APP_MOBILE_SHELL_MAIN_BASE,
                    NEXIA_SCROLLBAR,
                    showNav &&
                        "pb-[calc(var(--app-bottom-nav-height,4rem)+var(--pwa-update-banner-height,0px))]",
                    mainClassName,
                )}
            >
                {children}
            </main>
            {showNav ? bottomNav : null}
        </div>
    );
};
