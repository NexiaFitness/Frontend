/**
 * AppMoreSheet.test.tsx — La confirmación de cerrar sesión no desmonta la hoja.
 */

import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { LayoutDashboard } from "lucide-react";
import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { AppMoreSheet } from "../AppMoreSheet";

describe("AppMoreSheet", () => {
    it("mantiene la hoja al pedir confirmación de cerrar sesión", async () => {
        const user = userEvent.setup();
        render(
            <AppMoreSheet
                isOpen
                onClose={() => undefined}
                pathname="/dashboard"
                items={[
                    {
                        to: "/dashboard",
                        label: "Inicio",
                        icon: LayoutDashboard,
                        end: true,
                    },
                ]}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Cerrar sesión" }));

        expect(screen.getByRole("heading", { name: "¿Cerrar sesión?" })).toBeVisible();
        expect(screen.getByRole("heading", { name: "Más" })).toBeVisible();
    });

    it("ofrece instalar la app cuando la instalación está pendiente", async () => {
        const user = userEvent.setup();
        const onInstallApp = vi.fn();
        render(
            <AppMoreSheet
                isOpen
                onClose={() => undefined}
                pathname="/dashboard"
                items={[
                    {
                        to: "/dashboard",
                        label: "Inicio",
                        icon: LayoutDashboard,
                        end: true,
                    },
                ]}
                onInstallApp={onInstallApp}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Instalar app" }));
        expect(onInstallApp).toHaveBeenCalledTimes(1);
    });
});
