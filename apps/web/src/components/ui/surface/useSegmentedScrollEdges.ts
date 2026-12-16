/**
 * useSegmentedScrollEdges.ts — Mide el scroller y avisa qué bordes recortan.
 * Contexto: SegmentedScroll elige la máscara con este resultado.
 * Mantenimiento: escucha scroll y el tamaño del propio nodo y de su track.
 * @author Frontend Team
 * @since v9.2.3
 */

import { useLayoutEffect, useState } from "react";
import { segmentedScrollEdges, type SegmentedScrollEdges } from "./segmentedScrollEdges";

const REST: SegmentedScrollEdges = { start: false, end: false };

export function useSegmentedScrollEdges(el: HTMLElement | null): SegmentedScrollEdges {
    const [edges, setEdges] = useState<SegmentedScrollEdges>(REST);

    useLayoutEffect(() => {
        if (!el) return;

        const update = () => {
            const next = segmentedScrollEdges(el.scrollLeft, el.clientWidth, el.scrollWidth);
            setEdges((prev) =>
                prev.start === next.start && prev.end === next.end ? prev : next,
            );
        };

        update();
        el.addEventListener("scroll", update, { passive: true });
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
        observer?.observe(el);
        const track = el.firstElementChild;
        if (track) observer?.observe(track);

        return () => {
            el.removeEventListener("scroll", update);
            observer?.disconnect();
        };
    }, [el]);

    return edges;
}
