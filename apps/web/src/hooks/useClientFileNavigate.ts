/**
 * useClientFileNavigate.ts — Abrir la ficha con origen, o moverse dentro de ella.
 * Contexto: Volver y el atrás del teléfono salen de la ficha; las pestañas no cuentan.
 */

import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    navigateClientFileHref,
    openClientFile,
} from "@/lib/clientFileNavigation";

export function useOpenClientFile(): (to: string) => void {
    const navigate = useNavigate();
    const location = useLocation();
    return useCallback(
        (to: string) => {
            openClientFile(navigate, location, to);
        },
        [location, navigate],
    );
}

export function useNavigateClientFileHref(): (href: string) => void {
    const navigate = useNavigate();
    const location = useLocation();
    return useCallback(
        (href: string) => {
            navigateClientFileHref(navigate, location, href);
        },
        [location, navigate],
    );
}
