/**
 * ClientPlanningWriteBar.test.tsx — Acciones del plan: tres botones en escritorio, una fila
 * con hoja en móvil y nada cuando la ficha es de solo lectura.
 *
 * @author Frontend Team
 * @since v6.3.2
 */

import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@/test-utils/render";
import { ClientViewScopeContext } from "../clientViewScope";
import { ClientPlanningWriteBar } from "../ClientPlanningWriteBar";

const viewport = vi.hoisted(() => ({ isMd: true }));
vi.mock("@/hooks/useMediaQuery", () => ({ useMediaQuery: () => viewport.isMd }));

function renderBar({ readOnly = false, showConvert = true } = {}) {
    const handlers = { onConvert: vi.fn(), onDelete: vi.fn(), onEdit: vi.fn() };
    render(
        <ClientViewScopeContext.Provider value={{ readOnly }}>
            <ClientPlanningWriteBar showConvert={showConvert} {...handlers} />
        </ClientViewScopeContext.Provider>,
    );
    return handlers;
}

const button = (name: string) => screen.queryByRole("button", { name });

describe("ClientPlanningWriteBar", () => {
    beforeEach(() => {
        viewport.isMd = true;
    });

    it("en escritorio enseña las tres acciones", () => {
        renderBar();
        expect(button("Editar plan")).toBeInTheDocument();
        expect(button("Eliminar plan")).toBeInTheDocument();
        expect(button("Convertir en plantilla")).toBeInTheDocument();
        expect(button("Más opciones")).not.toBeInTheDocument();
    });

    it("en móvil deja a la vista editar y guarda el resto en la hoja", async () => {
        viewport.isMd = false;
        const user = userEvent.setup();
        const { onEdit, onDelete } = renderBar();
        expect(button("Eliminar plan")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Editar plan" }));
        expect(onEdit).toHaveBeenCalledOnce();

        await user.click(screen.getByRole("button", { name: "Más opciones" }));
        expect(screen.getByRole("dialog", { name: "Opciones del plan" })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Eliminar plan" }));
        expect(onDelete).toHaveBeenCalledOnce();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("en móvil no ofrece convertir un plan que ya es plantilla", async () => {
        viewport.isMd = false;
        const user = userEvent.setup();
        renderBar({ showConvert: false });
        await user.click(screen.getByRole("button", { name: "Más opciones" }));
        expect(button("Convertir en plantilla")).not.toBeInTheDocument();
        expect(button("Eliminar plan")).toBeInTheDocument();
    });

    it.each([true, false])("en solo lectura no pinta nada (escritorio: %s)", (isMd) => {
        viewport.isMd = isMd;
        renderBar({ readOnly: true });
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
