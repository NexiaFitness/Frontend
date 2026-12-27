/**
 * DashboardFrame.tsx — Armazón único del dashboard: menú, contenido y barra inferior.
 *
 * Contexto: lo usa DashboardShell para los tres roles, en móvil y en escritorio. Cambian el menú y
 * las clases; el contenido ocupa siempre el mismo sitio del árbol.
 *
 * Notas de mantenimiento: el `Outlet` se monta solo aquí. Con un layout por tamaño, React desmonta la
 * página al cruzar lg (girar una tablet) y se pierde lo que se estaba escribiendo en cualquier formulario.
 *
 * @author Frontend Team
 * @since 2026-12-27
 */

import React from "react";
import { Outlet } from "react-router-dom";
import { DashboardRouteErrorBoundary } from "@/components/errors/DashboardRouteErrorBoundary";
import { DASHBOARD_MAIN_SCROLL_ID } from "@/lib/dashboardScroll";

export interface DashboardFrameProps {
    className: string;
    mainClassName: string;
    /** Cabecera y, en escritorio, barra lateral. */
    top?: React.ReactNode;
    /** Barra inferior bajo lg. */
    bottom?: React.ReactNode;
}

export const DashboardFrame: React.FC<DashboardFrameProps> = ({
    className,
    mainClassName,
    top,
    bottom,
}) => (
    <div className={className}>
        {top}
        <main id={DASHBOARD_MAIN_SCROLL_ID} className={mainClassName}>
            <DashboardRouteErrorBoundary>
                <Outlet />
            </DashboardRouteErrorBoundary>
        </main>
        {bottom}
    </div>
);
