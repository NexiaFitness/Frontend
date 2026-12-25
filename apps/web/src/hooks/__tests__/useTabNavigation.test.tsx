/**
 * useTabNavigation.test.tsx — El cambio de tab empuja historial; el alias canónico reemplaza.
 */

import { describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useTabNavigation } from "../useTabNavigation";

vi.unmock("react-router-dom");
vi.mock("@/lib/dashboardScroll", () => ({
    scrollDashboardMainToTopAfterPaint: vi.fn(),
}));

function wrapperFor(initial: string) {
    return function Wrapper({ children }: { children: ReactNode }) {
        return <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>;
    };
}

describe("useTabNavigation", () => {
    it("al cambiar de tab deja la entrada anterior en el historial", () => {
        const { result } = renderHook(
            () => {
                const tabs = useTabNavigation({
                    validTabs: ["overview", "testing", "sessions"] as const,
                    defaultTab: "overview",
                });
                const location = useLocation();
                const navigate = useNavigate();
                return { ...tabs, location, navigate };
            },
            { wrapper: wrapperFor("/dashboard/clients/391?tab=testing") },
        );

        act(() => {
            result.current.setActiveTab("sessions");
        });

        expect(result.current.location.search).toBe("?tab=sessions");

        act(() => {
            result.current.navigate(-1);
        });

        expect(result.current.location.search).toBe("?tab=testing");
    });

    it("con replaceHistory el atrás no vuelve a la pestaña anterior", () => {
        const { result } = renderHook(
            () => {
                const tabs = useTabNavigation({
                    validTabs: ["overview", "testing", "sessions"] as const,
                    defaultTab: "overview",
                    replaceHistory: true,
                });
                const location = useLocation();
                const navigate = useNavigate();
                return { ...tabs, location, navigate };
            },
            {
                wrapper: function Wrapper({ children }: { children: ReactNode }) {
                    return (
                        <MemoryRouter
                            initialEntries={[
                                "/dashboard",
                                "/dashboard/clients/391?tab=testing",
                            ]}
                            initialIndex={1}
                        >
                            {children}
                        </MemoryRouter>
                    );
                },
            },
        );

        act(() => {
            result.current.setActiveTab("sessions");
        });

        expect(result.current.location.search).toBe("?tab=sessions");

        act(() => {
            result.current.navigate(-1);
        });

        expect(result.current.location.pathname).toBe("/dashboard");
    });
});
