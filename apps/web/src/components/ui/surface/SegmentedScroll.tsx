/**
 * SegmentedScroll.tsx — Scroller horizontal de la barra segmentada.
 * Contexto: TabsBar, la nav de fase y los filtros del catálogo comparten este nodo.
 * Mantenimiento: la máscara sale de nexiaSegmentedScrollMaskClass; en reposo no hay fade.
 * @author Frontend Team
 * @since v9.2.3
 */

import React, { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import {
    NEXIA_SEGMENTED_SCROLL,
    nexiaSegmentedScrollMaskClass,
} from "./platformPremiumPresentation";
import { useSegmentedScrollEdges } from "./useSegmentedScrollEdges";

type SegmentedScrollProps = {
    className?: string;
    children: React.ReactNode;
};

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
}

export const SegmentedScroll = React.forwardRef<HTMLDivElement, SegmentedScrollProps>(
    function SegmentedScroll({ className, children }, forwardedRef) {
        const localRef = useRef<HTMLDivElement>(null);
        const edges = useSegmentedScrollEdges(localRef);

        const setNode = useCallback(
            (node: HTMLDivElement | null) => {
                localRef.current = node;
                assignRef(forwardedRef, node);
            },
            [forwardedRef],
        );

        return (
            <div
                ref={setNode}
                className={cn(
                    NEXIA_SEGMENTED_SCROLL,
                    nexiaSegmentedScrollMaskClass(edges),
                    className,
                )}
                style={{ WebkitOverflowScrolling: "touch" }}
            >
                {children}
            </div>
        );
    },
);
