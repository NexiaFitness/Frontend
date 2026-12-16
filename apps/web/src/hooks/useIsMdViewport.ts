/**
 * useIsMdViewport.ts — Detecta breakpoint md (≥768px).
 */

import { useEffect, useState } from "react";

const MD_QUERY = "(min-width: 768px)";

export function useIsMdViewport(): boolean {
    const [isMd, setIsMd] = useState(() => {
        if (typeof window === "undefined") return false;
        return window.matchMedia(MD_QUERY).matches;
    });

    useEffect(() => {
        const mql = window.matchMedia(MD_QUERY);
        const onChange = () => setIsMd(mql.matches);
        mql.addEventListener("change", onChange);
        return () => mql.removeEventListener("change", onChange);
    }, []);

    return isMd;
}