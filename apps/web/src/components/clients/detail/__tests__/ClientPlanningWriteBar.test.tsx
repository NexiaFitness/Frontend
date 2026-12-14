/**
 * ClientPlanningWriteBar.test.tsx — La barra de escritura del plan no aparece
 * cuando la ficha es de solo lectura.
 *
 * @author Frontend Team
 * @since v6.3.2
 */

import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@/test-utils/render";
import { ClientViewScopeContext } from "../clientViewScope";
import { ClientPlanningWriteBar } from "../ClientPlanningWriteBar";

function renderBar(readOnly: boolean) {
    return render(
        <ClientViewScopeContext.Provider value={{ readOnly }}>
            <ClientPlanningWriteBar
                showConvert
                onConvert={vi.fn()}
                onDelete={vi.fn()}
                onEdit={vi.fn()}
            />
        </ClientViewScopeContext.Provider>,
    );
}

describe("ClientPlanningWriteBar", () => {
    it("offers edit, delete and convert while the file is open", () => {
        renderBar(false);
        expect(screen.getByRole("button", { name: "Editar plan" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Eliminar plan" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Convertir en plantilla" })).toBeInTheDocument();
    });

    it("renders nothing when the file is read only", () => {
        renderBar(true);
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
