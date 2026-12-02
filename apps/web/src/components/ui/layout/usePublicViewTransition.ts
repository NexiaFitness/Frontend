/**
 * usePublicViewTransition.ts — Fundido entre las vistas públicas de entrada.
 * Contexto: PublicLayout permanece montado y confirma cuándo React ha mostrado la nueva ruta.
 * Mantenimiento: Solo se incluyen rutas de carga inmediata y enlaces normales a la misma web.
 * @author Frontend Team
 * @since v4.5.0
 */

import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "@nexia/shared/config/constants";

const TRANSITION_PATHS = new Set<string>([ROUTES.HOME, ROUTES.LOGIN, ROUTES.REGISTER]);

export function usePublicViewTransition() {
    const location = useLocation();
    const navigate = useNavigate();
    const finishUpdate = useRef<(() => void) | null>(null);

    useLayoutEffect(() => {
        return () => {
            finishUpdate.current?.();
            finishUpdate.current = null;
        };
    }, [location.key]);

    return (event: MouseEvent<HTMLDivElement>) => {
        if (
            !document.startViewTransition ||
            !TRANSITION_PATHS.has(location.pathname) ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
        ) return;

        const anchor = event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>("a[href]")
            : null;
        if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;

        const destination = new URL(anchor.href);
        if (
            destination.origin !== window.location.origin ||
            destination.pathname === location.pathname ||
            !TRANSITION_PATHS.has(destination.pathname)
        ) return;

        event.preventDefault();
        if (finishUpdate.current) return;

        // BrowserRouter puede diferir el render. La nueva vista debe existir antes de capturarla.
        const committed = new Promise<void>((resolve) => {
            finishUpdate.current = resolve;
        });
        document.startViewTransition(() => {
            navigate(destination.pathname + destination.search + destination.hash);
            return committed;
        });
    };
}
