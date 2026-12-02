/**
 * useLandingNavbar.ts — Apariencia de la navbar según el scroll de la portada.
 * Contexto: PublicLayout posee el contenedor que se desplaza, no la ventana.
 * Mantenimiento: El umbral solo cambia la presentación y no altera el layout.
 * @author Frontend Team
 * @since v4.5.0
 */

import { useEffect, useState, type UIEvent } from "react";
import type { NavbarPublicAppearance } from "./navbarPresentation";

const SOLID_HEADER_SCROLL_TOP = 24;

export function useLandingNavbar(onLanding: boolean) {
    const [hasScrolled, setHasScrolled] = useState(false);

    useEffect(() => {
        if (!onLanding) setHasScrolled(false);
    }, [onLanding]);

    function handleScroll(event: UIEvent<HTMLElement>) {
        setHasScrolled(event.currentTarget.scrollTop >= SOLID_HEADER_SCROLL_TOP);
    }

    const publicAppearance: NavbarPublicAppearance = onLanding
        ? hasScrolled ? "landing-scrolled" : "landing"
        : "default";

    return { publicAppearance, onScroll: onLanding ? handleScroll : undefined };
}
