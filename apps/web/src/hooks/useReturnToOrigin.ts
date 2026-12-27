/**
 * useReturnToOrigin.ts — Volver al origen o a la sección, sin salir de la app.
 * Contexto: pantallas admin, entrenador y atleta que aún no usan navigateDashboardBack.
 * Notas: `from` solo vale si es una ruta interna. El historial se mide con `idx`,
 * no con `location.key`: tras un redirect la key deja de ser "default" aunque idx sea 0.
 */

import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type OriginLocationState = {
    from?: string;
    tab?: string;
};

interface UseReturnToOriginOptions {
    fallbackPath?: string;
    replace?: boolean;
}

function readSafeOriginPath(value: unknown): string | null {
    if (typeof value !== "string" || value.length === 0) return null;
    if (!value.startsWith("/") || value.startsWith("//")) return null;
    if (value.includes("://") || value.includes("..")) return null;
    return value;
}

function historyHasPreviousEntry(): boolean {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    return typeof idx === "number" && idx > 0;
}

export const useReturnToOrigin = (options: UseReturnToOriginOptions = {}) => {
    const location = useLocation();
    const navigate = useNavigate();

    const originState = (location.state as OriginLocationState | undefined) ?? {};
    const originPath = readSafeOriginPath(originState.from);

    const goBack = useCallback(
        (overrideOptions: UseReturnToOriginOptions = {}) => {
            const fallback =
                overrideOptions.fallbackPath ??
                options.fallbackPath ??
                "/dashboard";

            const replace = overrideOptions.replace ?? options.replace ?? false;

            if (originPath) {
                const destinationState =
                    originState.tab !== undefined ? { tab: originState.tab } : undefined;

                navigate(originPath, {
                    replace,
                    state: destinationState,
                });
                return;
            }

            if (historyHasPreviousEntry()) {
                navigate(-1);
                return;
            }

            navigate(fallback, { replace });
        },
        [originPath, originState.tab, navigate, options.fallbackPath, options.replace]
    );

    return {
        originPath: originPath ?? undefined,
        originState,
        goBack,
    };
};
