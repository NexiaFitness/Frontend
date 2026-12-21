/**
 * orgHorizontalBarShare.ts — Parte de una barra respecto al máximo de la lista.
 * Contexto: OrgHorizontalBarList y las barras de altas/bajas de Estadísticas.
 * Notas de mantenimiento: el resultado es el ancho visual, no un porcentaje de negocio.
 * @author Frontend Team
 * @since 2026-12-21
 */

export function orgBarSharePercent(value: number, max: number): number {
    if (max <= 0) return 0;
    return (value / max) * 100;
}
