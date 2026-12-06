/**
 * AppNavbar — Orquestador de la navbar unificada (público y dashboard).
 *
 * Contexto: Componente de composición/presentación. La variante es siempre explícita
 * y la decide el layout (PublicLayout o DashboardShell). Compone NavbarShell,
 * NavbarLogo, NavbarPublicActions o NavbarUserBlock, NavbarMobileTrigger y el drawer
 * correspondiente (NexiaSideMenu en público, DashboardDrawer en dashboard).
 *
 * Notas: No infiere contexto por ruta ni auth. useSelector solo para obtener user
 * en rama dashboard (datos de presentación para NavbarUserBlock y DashboardDrawer).
 * El cajón del dashboard sigue visible hasta lg: la barra lateral entra en ese
 * mismo corte (hidden lg:flex). El público esconde el botón en md, cuando ya
 * se ven los enlaces.
 *
 * @author Frontend Team
 * @since v1.0.0
 * @updated Consolidación: variante explícita obligatoria (layout decide contexto)
 */

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { NavbarShell } from "./NavbarShell";
import { NavbarLogo } from "./NavbarLogo";
import { NavbarPublicActions } from "./NavbarPublicActions";
import { NavbarUserBlock } from "./NavbarUserBlock";
import { NavbarMobileTrigger } from "./NavbarMobileTrigger";
import { NexiaSideMenu } from "./NexiaSideMenu";
import { DashboardDrawer } from "./DashboardDrawer";
import { TrainerGlobalInboxBell } from "@/components/dashboard/trainer/TrainerGlobalInboxBell";
import type { RootState } from "@nexia/shared/store";
import { USER_ROLES } from "@nexia/shared/utils/roles";
import type { NavbarPublicAppearance } from "./navbarPresentation";

export interface AppNavbarProps {
    /** Variante obligatoria; decidida por el layout que monta AppNavbar. */
    variant: "public" | "dashboard";
    /** Items del menú dashboard (solo en variante dashboard). */
    menuItems?: Array<{ label: string; path: string; section?: string }>;
    /** Subtítulo del footer del drawer dashboard (solo en variante dashboard). */
    footerSubtitle?: string;
    /** Selector de contexto del cajón móvil. Recibe el cierre del cajón. */
    contextMenu?: (close: () => void) => React.ReactNode;
    /** Apariencia opcional de la cabecera pública, decidida por su layout. */
    publicAppearance?: NavbarPublicAppearance;
}

export const AppNavbar: React.FC<AppNavbarProps> = ({
    variant,
    menuItems = [],
    footerSubtitle,
    contextMenu,
    publicAppearance = "default",
}) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);
    const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);

    if (variant === "dashboard") {
        const showGlobalInbox =
            user?.role === USER_ROLES.TRAINER || user?.role === USER_ROLES.ADMIN;

        return (
            <>
                <NavbarShell variant="dashboard">
                    <NavbarLogo size="large" onNavigate={closeMobileMenu} />
                    <div className="flex items-center gap-4">
                        {showGlobalInbox && <TrainerGlobalInboxBell />}
                        <NavbarUserBlock user={user} />
                        <div className="lg:hidden">
                            <NavbarMobileTrigger
                                onClick={toggleMobileMenu}
                                isOpen={isMobileMenuOpen}
                                aria-label="Abrir menú"
                            />
                        </div>
                    </div>
                </NavbarShell>
                <DashboardDrawer
                    isOpen={isMobileMenuOpen}
                    onClose={closeMobileMenu}
                    menuItems={menuItems}
                    user={user}
                    footerSubtitle={footerSubtitle}
                    contextMenu={contextMenu}
                />
            </>
        );
    }

    if (publicAppearance !== "default") {
        return (
            <NavbarShell variant="public" publicAppearance={publicAppearance}>
                <NavbarLogo size="landing" />
                <NavbarPublicActions appearance={publicAppearance === "auth" ? "auth" : "landing"} />
            </NavbarShell>
        );
    }

    return (
        <>
            <NavbarShell variant="public">
                <NavbarLogo size="default" onNavigate={closeMobileMenu} />
                <div className="flex items-center">
                    <NavbarPublicActions />
                    <div className="md:hidden">
                        <NavbarMobileTrigger
                            onClick={toggleMobileMenu}
                            isOpen={isMobileMenuOpen}
                            aria-label="Abrir menú"
                        />
                    </div>
                </div>
            </NavbarShell>
            <NexiaSideMenu
                isOpen={isMobileMenuOpen}
                onClose={closeMobileMenu}
            />
        </>
    );
};
