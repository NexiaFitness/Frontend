/**
 * useDashboardScrollOnNavigation.ts — Scroll del main al cambiar de ruta o query.
 * Contexto: DashboardShell; tabs en URL y navegación entre vistas.
 * Notas de mantenimiento: AfterPaint se cancela al cambiar de ubicación o al desmontar.
 * @author Frontend Team
 * @since v6.2.0
 */

import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
    scrollDashboardMainToTopAfterPaint,
    shouldResetDashboardScrollOnNavigation,
} from "@/lib/dashboardScroll";

export function useDashboardScrollOnNavigation(): void {
    const location = useLocation();
    const prevLocationRef = useRef<{
        pathname: string;
        search: string;
    } | null>(null);

    useLayoutEffect(() => {
        const next = {
            pathname: location.pathname,
            search: location.search,
        };
        const prev = prevLocationRef.current;
        prevLocationRef.current = next;

        if (!shouldResetDashboardScrollOnNavigation(prev, next)) {
            return;
        }
        return scrollDashboardMainToTopAfterPaint();
    }, [location.pathname, location.search, location.key]);
}
