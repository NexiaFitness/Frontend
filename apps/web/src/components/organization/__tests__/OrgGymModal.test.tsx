/**
 * OrgGymModal.test.tsx — Un centro sin nombre no se envía.
 * Contexto: F1-P5b. Crear y editar comparten el formulario.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { OrgGymModal } from "../OrgGymModal";

describe("OrgGymModal", () => {
    it("no crea un centro si el nombre está vacío", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(
            <OrgGymModal
                open
                mode="create"
                initialName=""
                initialAddress=""
                sending={false}
                error={null}
                onClose={vi.fn()}
                onSubmit={onSubmit}
            />,
        );
        await user.click(screen.getByRole("button", { name: "Crear centro" }));
        expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("abre la edición con el nombre que ya tiene el centro", () => {
        render(
            <OrgGymModal
                open
                mode="edit"
                initialName="Centro Norte"
                initialAddress="Calle 1"
                sending={false}
                error={null}
                onClose={vi.fn()}
                onSubmit={vi.fn()}
            />,
        );
        expect(screen.getByRole("heading", { name: "Editar centro" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Nombre/)).toHaveValue("Centro Norte");
        expect(screen.getByLabelText(/Dirección/)).toHaveValue("Calle 1");
    });
});
