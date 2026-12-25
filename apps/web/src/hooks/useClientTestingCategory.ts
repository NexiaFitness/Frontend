/**
 * useClientTestingCategory.ts — Categoría activa del tab Tests, sincronizada con `?category=`.
 *
 * Contexto: al volver de registrar una evaluación, el tab Tests debe reabrir
 * la misma categoría (p. ej. Fuerza) en lugar de caer siempre en Movilidad.
 * Notas de mantenimiento: la categoría vive en la URL para que el retorno
 * (`location.state.from` o el fallback) conserve el filtro.
 */

import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { TestCategory } from "@nexia/shared";
import { isTestingCategory } from "@/components/clients/detail/clientTestingPresentation";

const DEFAULT_CATEGORY: TestCategory = "mobility";

export function useClientTestingCategory(): {
    activeCategory: TestCategory;
    setActiveCategory: (category: TestCategory) => void;
} {
    const [searchParams, setSearchParams] = useSearchParams();
    const raw = searchParams.get("category");
    const activeCategory = isTestingCategory(raw) ? raw : DEFAULT_CATEGORY;

    const setActiveCategory = useCallback(
        (category: TestCategory) => {
            const next = new URLSearchParams(searchParams);
            next.set("tab", "testing");
            next.set("category", category);
            setSearchParams(next, { replace: true });
        },
        [searchParams, setSearchParams],
    );

    return { activeCategory, setActiveCategory };
}
