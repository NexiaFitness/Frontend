/**
 * AppBottomNav.test.tsx — Barra inferior común: destinos, Más y altura publicada.
 */

import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { LayoutDashboard, Users } from "lucide-react";
import { render } from "@/test-utils/render";
import { AppBottomNav } from "../AppBottomNav";

describe("AppBottomNav", () => {
    it("pinta destinos con icono y el botón Más", () => {
        render(
            <AppBottomNav
                items={[
                    { to: "/dashboard", label: "Inicio", icon: LayoutDashboard, end: true },
                    { to: "/dashboard/clients", label: "Clientes", icon: Users },
                ]}
                ariaLabel="Navegación principal entrenador"
                more={{
                    label: "Más",
                    active: false,
                    expanded: false,
                    onOpen: () => undefined,
                }}
            />,
            { initialEntries: ["/dashboard"] },
        );

        expect(screen.getByRole("navigation", { name: "Navegación principal entrenador" })).toBeVisible();
        expect(screen.getByRole("link", { name: "Inicio" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Más" })).toHaveAttribute("aria-expanded", "false");
    });
});
