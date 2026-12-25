/**
 * physicalTestUnits.ts — Unidad canónica de un test físico.
 * Contexto: el catálogo guarda m, s, kg y cm. Filas antiguas aún dicen metros o seg.
 * Notas de mantenimiento: la UI enseña la forma corta. El backend persiste la misma.
 * @author Frontend Team
 * @since 2026-12-25
 */

const UNIT_ALIASES: Record<string, string> = {
    m: "m",
    metro: "m",
    metros: "m",
    s: "s",
    seg: "s",
    segundo: "s",
    segundos: "s",
    kg: "kg",
    kilogramo: "kg",
    kilogramos: "kg",
    cm: "cm",
    centimetro: "cm",
    centimetros: "cm",
    "°": "°",
    "ml/kg/min": "ml/kg/min",
    reps: "reps",
    watts: "watts",
};

export const PHYSICAL_TEST_UNIT_OPTIONS: { value: string; label: string }[] = [
    { value: "kg", label: "kg" },
    { value: "cm", label: "cm" },
    { value: "m", label: "m" },
    { value: "s", label: "s" },
    { value: "°", label: "°" },
    { value: "ml/kg/min", label: "ml/kg/min" },
    { value: "reps", label: "reps" },
    { value: "watts", label: "watts" },
];

export function canonicalPhysicalTestUnit(unit: string): string {
    const trimmed = unit.trim();
    if (!trimmed) return "";
    return UNIT_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}
