/**
 * NavbarPublicActions — Enlaces de navegación pública (Iniciar sesión, Registrarse, etc.).
 *
 * Contexto: Pieza reutilizable de la navbar unificada para contexto público.
 * Usa usePublicNavigation con la ruta actual; solo presentación de links.
 *
 * Notas: En portada y acceso hay un enlace también en móvil. El resto usa el drawer.
 * No contiene lógica de negocio; el hook en shared es la fuente de verdad.
 *
 * @author Frontend Team
 * @since v1.0.0
 */

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "@nexia/shared/config/constants";
import { usePublicNavigation } from "@nexia/shared/hooks/usePublicNavigation";
import clsx from "clsx";
import { NAVBAR_LANDING_ACTIONS, NAVBAR_LANDING_LINK, NAVBAR_PUBLIC_LINK } from "./navbarPresentation";

export interface NavbarPublicActionsProps {
    className?: string;
    appearance?: "landing" | "auth";
}

export const NavbarPublicActions: React.FC<NavbarPublicActionsProps> = ({
    className,
    appearance,
}) => {
    const location = useLocation();
    const { visibleNavigationItems } = usePublicNavigation({
        currentPath: location.pathname,
    });

    if (visibleNavigationItems.length === 0) {
        return null;
    }

    const compactPath = appearance === "auth" ? ROUTES.HOME : ROUTES.LOGIN;

    return (
        <div
            className={clsx(
                appearance ? NAVBAR_LANDING_ACTIONS : "hidden md:flex items-center space-x-8",
                className,
            )}
            role="navigation"
            aria-label="Navegación pública"
        >
            {visibleNavigationItems.map((item) => (
                <Link
                    key={item.path}
                    to={item.path}
                    className={clsx(
                        appearance ? NAVBAR_LANDING_LINK : NAVBAR_PUBLIC_LINK,
                        appearance && item.path !== compactPath && "max-md:hidden",
                    )}
                >
                    {item.label}
                </Link>
            ))}
        </div>
    );
};
