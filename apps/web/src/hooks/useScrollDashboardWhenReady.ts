/**
 * useScrollDashboardWhenReady.ts — Scroll al inicio cuando la vista termina de cargar.
 * Contexto: datos lazy, RTK y pantallas que montan el main del dashboard.
 * Notas de mantenimiento: una sola vez por montaje; al desmontar hay que cancelar los reintentos de AfterPaint.
 * @author Frontend Team
 * @since v6.2.0
 */

import { useLayoutEffect, useRef } from "react";
import { scrollDashboardMainToTopAfterPaint } from "@/lib/dashboardScroll";

export function useScrollDashboardWhenReady(isReady: boolean): void {
    const hasScrolledRef = useRef(false);

    useLayoutEffect(() => {
        if (!isReady || hasScrolledRef.current) return;
        hasScrolledRef.current = true;
        return scrollDashboardMainToTopAfterPaint();
    }, [isReady]);
}
