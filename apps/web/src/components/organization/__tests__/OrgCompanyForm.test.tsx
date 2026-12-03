/**
 * OrgCompanyForm.test.tsx — Un nombre vacío o un correo imposible no se envían.
 * Contexto: F1-P5b, pestaña Empresa.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { OrgCompanyForm } from "../OrgCompanyForm";

function renderForm(onSubmit = vi.fn()) {
    render(
        <OrgCompanyForm
            initialName="QA Centro Selector"
            initialDescription=""
            initialBillingEmail=""
            sending={false}
            error={null}
            onSubmit={onSubmit}
        />,
    );
    return onSubmit;
}

describe("OrgCompanyForm", () => {
    it("no guarda si el nombre queda vacío", async () => {
        const user = userEvent.setup();
        const onSubmit = renderForm();
        const name = screen.getByLabelText(/Nombre/);
        await user.clear(name);
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));
        expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("no guarda un correo de facturación imposible", async () => {
        const user = userEvent.setup();
        const onSubmit = renderForm();
        await user.type(screen.getByLabelText(/Correo de facturación/), "no-es-correo");
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));
        expect(screen.getByText("El correo no es válido.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("envía el nombre recortado y deja vacíos la descripción y el correo", async () => {
        const user = userEvent.setup();
        const onSubmit = renderForm();
        const name = screen.getByLabelText(/Nombre/);
        await user.clear(name);
        await user.type(name, "  Centro Norte  ");
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));
        expect(onSubmit).toHaveBeenCalledWith({
            name: "Centro Norte",
            description: "",
            billingEmail: "",
        });
    });
});
