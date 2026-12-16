/**
 * segmentedScrollEdges.ts — Qué bordes de un scroller horizontal recortan contenido.
 * Contexto: la máscara de TabsBar solo debe desvanecer un lado si ese lado corta ítems.
 * Mantenimiento: 1px de tolerancia absorbe el subpíxel; no es un umbral visual.
 * @author Frontend Team
 * @since v9.2.3
 */

export type SegmentedScrollEdges = {
    start: boolean;
    end: boolean;
};

const EDGE_SLOP_PX = 1;

export function segmentedScrollEdges(
    scrollLeft: number,
    clientWidth: number,
    scrollWidth: number,
): SegmentedScrollEdges {
    const hidden = Math.max(0, scrollWidth - clientWidth);
    if (hidden <= EDGE_SLOP_PX) return { start: false, end: false };
    return {
        start: scrollLeft > EDGE_SLOP_PX,
        end: scrollLeft < hidden - EDGE_SLOP_PX,
    };
}
