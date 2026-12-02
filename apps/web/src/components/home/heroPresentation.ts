/**
 * heroPresentation.ts — Copy y dirección artística de la portada comercial.
 * Contexto: HeroSection monta una sola foto según el ancho y la orientación.
 * Mantenimiento: Mantener la consulta del picture alineada con el corte visual del módulo CSS.
 * @author Frontend Team
 * @since v4.5.0
 */

import portrait from "./hero-athlete-portrait.webp";
import wide from "./hero-athlete-wide.webp";

export { default as heroStyles } from "./heroPresentation.module.css";

export const HERO_DESKTOP_MEDIA =
    "(min-width: 64rem) and (min-aspect-ratio: 1/1), (min-width: 48rem) and (min-aspect-ratio: 4/3)";
export const HERO_MEDIA = { portrait, wide } as const;
// React 18 pasa el atributo HTML nativo si se escribe en minúsculas.
export const HERO_IMAGE_PRIORITY = { fetchpriority: "high" } as const;

export const HERO_COPY = {
    titleLead: "Planifica mejor.",
    titleCloseLead: "Entrena con",
    titleCloseAccent: "criterio.",
    description: "Programa sesiones y sigue el progreso de tus atletas desde un solo lugar.",
    cta: "Empezar ahora",
} as const;
