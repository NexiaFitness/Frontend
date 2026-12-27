/**
 * physicalQualityColors.ts — Color de cada cualidad física, igual en toda la app.
 *
 * Contexto: decisión D-RS-7 (docs/planificacion/recorrido-sesion-2026-12). El color va atado al
 * slug y no a la posición en el catálogo: así no cambia mientras el catálogo carga. En pantalla
 * va siempre con el nombre de la cualidad al lado.
 */

const QUALITY_HEX_BY_SLUG: Readonly<Record<string, string>> = {
  fuerza_maxima: "#376EF4",
  hipertrofia: "#DC53C2",
  fuerza_resistencia: "#E26B1B",
  potencia: "#8FDF32",
  resistencia_aerobica: "#15AB83",
  resistencia_anaerobica: "#8766BB",
  cardio_extensivo: "#24922D",
  cardio_intensivo: "#DF90A8",
  movilidad: "#95A3FC",
  velocidad: "#EEA7F4",
  estabilidad: "#C8C4B6",
  equilibrio: "#A86BFD",
  coordinacion: "#717E75",
};

/** Reparto agregado «General» o cualidad fuera del catálogo. */
const NEUTRAL_QUALITY_HEX = "#0E7490";

export interface PhysicalQualityCatalogEntry {
  name: string;
  slug: string;
  display_order?: number;
}

/** Resuelve slug de catálogo a partir del nombre mostrado en analytics. */
export function resolvePhysicalQualitySlug(
  displayName: string,
  catalog?: PhysicalQualityCatalogEntry[]
): string {
  const normalized = displayName.trim().toLowerCase();
  if (catalog?.length) {
    const byName = catalog.find((c) => c.name.trim().toLowerCase() === normalized);
    if (byName) return byName.slug;
    const bySlug = catalog.find((c) => c.slug.trim().toLowerCase() === normalized);
    if (bySlug) return bySlug.slug;
  }
  return normalized
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "_");
}

/** Color (hex) de una cualidad por su slug. Única vía para pintarla. */
export function getPhysicalQualityColor(slug: string): string {
  return QUALITY_HEX_BY_SLUG[slug.toLowerCase()] ?? NEUTRAL_QUALITY_HEX;
}
