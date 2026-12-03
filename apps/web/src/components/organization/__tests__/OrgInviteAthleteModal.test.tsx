/**
 * OrgInviteAthleteModal.test.tsx — El alta no sale con el nombre vacío.
 * Contexto: F1-P5b. El 409 se enseña con el texto de la API. El enlace de
 * desarrollo se enseña cuando la respuesta lo trae.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { OrgInviteAthleteModal } from "../OrgInviteAthleteModal";

describe("OrgInviteAthleteModal", () => {
    it("no envía si falta el nombre", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(
            <OrgInviteAthleteModal
                open
                sending={false}
                error={null}
                link={null}
                onClose={vi.fn()}
                onSubmit={onSubmit}
            />,
        );
        await user.type(screen.getByLabelText(/Correo/), "ana@nexia.dev");
        await user.click(screen.getByRole("button", { name: "Enviar invitación" }));
        expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("enseña el texto de la API y, si hay enlace, lo deja abrir", () => {
        render(
            <OrgInviteAthleteModal
                open
                sending={false}
                error="Ese correo ya es cliente de la empresa."
                link={null}
                onClose={vi.fn()}
                onSubmit={vi.fn()}
            />,
        );
        expect(screen.getByText("Ese correo ya es cliente de la empresa.")).toBeInTheDocument();
    });

    it("enseña el enlace cuando la API lo devuelve", () => {
        render(
            <OrgInviteAthleteModal
                open
                sending={false}
                error={null}
                link="http://localhost:5173/invitation?token=abc"
                onClose={vi.fn()}
                onSubmit={vi.fn()}
            />,
        );
        expect(screen.getByRole("link", { name: /invitation\?token=abc/ })).toHaveAttribute(
            "href",
            "http://localhost:5173/invitation?token=abc",
        );
    });
});
