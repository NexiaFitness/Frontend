/**
 * Layout público de NEXIA
 *
 * Envuelve todas las páginas accesibles sin autenticación.
 * Incluye la navbar unificada (AppNavbar) en la parte superior
 * y un <Outlet /> para renderizar el contenido específico de cada ruta.
 *
 * Ajuste:
 * - Solo en la portada, la navbar se superpone al hero y toma fondo con el scroll.
 * - El main gestiona el scroll sin empujar la navbar.
 *
 * @autor Frontend Team
 * @since v1.0.0
 * @updated v2.2.0 - Fix scroll en móviles/tablets para no ocultar navbar
 * @updated Fase 2 - navbar unificada (AppNavbar)
 */

import React from "react";
import { matchPath, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "@nexia/shared/config/constants";
import { AppNavbar } from "./navbar/AppNavbar";
import { useLandingNavbar } from "./navbar/useLandingNavbar";
import { usePublicViewTransition } from "./usePublicViewTransition";
import { PublicSiteFooter } from "./PublicSiteFooter";
import { NEXIA_SCROLLBAR } from "./scrollPresentation";
import { cn } from "@/lib/utils";
import publicStyles from "./publicLayoutPresentation.module.css";

const AUTH_PATHS = [
    ROUTES.LOGIN,
    ROUTES.REGISTER,
    ROUTES.FORGOT_PASSWORD,
    "/reset-password",
    "/verify-email",
];

export const PublicLayout: React.FC = () => {
    const { pathname } = useLocation();
    const onLanding = pathname === ROUTES.HOME;
    const onAuth = AUTH_PATHS.some((path) => matchPath(path, pathname));
    const { publicAppearance, onScroll } = useLandingNavbar(onLanding);
    const onPublicLink = usePublicViewTransition();

    return (
        <div
            className={cn(
                "relative flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-background",
                publicStyles.publicScene,
                onAuth && publicStyles.authScene,
            )}
            onClickCapture={onPublicLink}
        >
            <AppNavbar variant="public" publicAppearance={onAuth ? "auth" : publicAppearance} />
            <main
                key={onLanding || onAuth ? pathname : "public"}
                className={cn(
                    "min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-[var(--pwa-update-banner-height,0px)]",
                    NEXIA_SCROLLBAR
                )}
                onScroll={onScroll}
            >
                {onAuth ? (
                    <div className="flex min-h-full flex-col">
                        <Outlet />
                    </div>
                ) : <Outlet />}
                <PublicSiteFooter />
            </main>
        </div>
    );
};
