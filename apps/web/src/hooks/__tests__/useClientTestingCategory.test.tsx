/**
 * useClientTestingCategory.test.tsx — La categoría de Tests vive en `?category=`.
 */

import { describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useClientTestingCategory } from "../useClientTestingCategory";
import { clientTestingTabPath } from "@/components/clients/detail/clientTestingPresentation";

vi.unmock("react-router-dom");

function wrapperFor(initial: string) {
    return function Wrapper({ children }: { children: ReactNode }) {
        return <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>;
    };
}

describe("useClientTestingCategory", () => {
    it("lee strength desde la URL y no cae en mobility", () => {
        const { result } = renderHook(() => useClientTestingCategory(), {
            wrapper: wrapperFor("/dashboard/clients/391?tab=testing&category=strength"),
        });

        expect(result.current.activeCategory).toBe("strength");
    });

    it("al elegir Fuerza escribe category en la URL", () => {
        const { result } = renderHook(
            () => {
                const category = useClientTestingCategory();
                const location = useLocation();
                return { ...category, location };
            },
            { wrapper: wrapperFor("/dashboard/clients/391?tab=testing") },
        );

        act(() => {
            result.current.setActiveCategory("strength");
        });

        expect(result.current.activeCategory).toBe("strength");
        expect(result.current.location.search).toContain("category=strength");
        expect(result.current.location.search).toContain("tab=testing");
    });
});

describe("clientTestingTabPath", () => {
    it("incluye la categoría válida en el retorno al tab Tests", () => {
        expect(clientTestingTabPath(391, "strength")).toBe(
            "/dashboard/clients/391?tab=testing&category=strength",
        );
    });

    it("omite una categoría inválida", () => {
        expect(clientTestingTabPath(391, "libras")).toBe(
            "/dashboard/clients/391?tab=testing",
        );
    });
});
