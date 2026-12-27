/**
 * useDashboardScreenBack.ts — «Volver» como el atrás del teléfono, o a la sección si no hay historial.
 * Contexto: pantallas de detalle bajo /dashboard. Reutiliza navigateDashboardBack.
 */

import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { navigateDashboardBack } from "@/lib/sessionDetailNavigation";

export function useDashboardScreenBack(
    fallbackPath: string,
    replaceFallback = false,
): () => void {
    const navigate = useNavigate();
    const location = useLocation();
    return useCallback(() => {
        navigateDashboardBack(navigate, location.state, fallbackPath, replaceFallback);
    }, [fallbackPath, location.state, navigate, replaceFallback]);
}
