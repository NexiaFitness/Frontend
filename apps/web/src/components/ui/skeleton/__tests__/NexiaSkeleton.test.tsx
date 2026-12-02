/**
 * NexiaSkeleton.test.tsx — Las cuatro piezas de espera.
 * Contexto: F1-UI0. Cada pieza queda fuera del árbol accesible y respeta motion-reduce.
 * Notas de mantenimiento: no cubre AthletePageSkeleton.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { render } from "@/test-utils/render";
import {
    NexiaSkeletonBlock,
    NexiaSkeletonCard,
    NexiaSkeletonLine,
    NexiaSkeletonRow,
} from "../NexiaSkeleton";

describe("NexiaSkeleton", () => {
    it("pinta línea, bloque, fila y tarjeta sin anunciarlas", () => {
        render(
            <div>
                <NexiaSkeletonLine />
                <NexiaSkeletonBlock />
                <NexiaSkeletonRow />
                <NexiaSkeletonCard />
            </div>,
        );

        const line = document.querySelector('[data-nexia-skeleton="line"]');
        const block = document.querySelector('[data-nexia-skeleton="block"]');
        const row = document.querySelector('[data-nexia-skeleton="row"]');
        const card = document.querySelector('[data-nexia-skeleton="card"]');

        expect(line).toHaveClass("animate-pulse", "motion-reduce:animate-none");
        expect(line).toHaveAttribute("aria-hidden", "true");
        expect(block).toHaveAttribute("aria-hidden", "true");
        expect(row).toHaveAttribute("aria-hidden", "true");
        expect(card).toHaveAttribute("aria-hidden", "true");
        expect(card?.querySelectorAll('[data-nexia-skeleton="line"]')).toHaveLength(3);
    });
});
