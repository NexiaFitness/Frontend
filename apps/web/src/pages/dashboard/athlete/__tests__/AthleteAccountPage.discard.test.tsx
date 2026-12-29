/**
 * AthleteAccountPage.discard.test.tsx — Cancelar perfil o contraseña no deja borrador.
 * Contexto: el sheet móvil se cierra con Escape; el estado del formulario vive en la página.
 * Notas de mantenimiento: matchMedia de tests deja el layout por debajo de lg, así que se usa BottomSheet.
 * @author Frontend Team
 * @since v14.0.17
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { render } from "@/test-utils/render";
import { server } from "@/test-utils/utils/msw";
import { clearReduxMocks, setAuthenticatedUser } from "@/test-utils/mocks";
import { validAthleteUser } from "@/test-utils/fixtures/auth";
import { AthleteAccountPage } from "@/pages/dashboard/athlete/AthleteAccountPage";

describe("AthleteAccountPage discard", () => {
    beforeEach(() => {
        clearReduxMocks();
        HTMLElement.prototype.scrollTo = () => {};
        server.use(http.get("*/clients/profile", () => HttpResponse.json({})));
        setAuthenticatedUser(validAthleteUser);
    });

    it("cerrar editar perfil descarta el borrador al reabrir", async () => {
        const user = userEvent.setup();
        render(<AthleteAccountPage />);

        await user.click(await screen.findByRole("button", { name: /Editar perfil/ }));
        const firstName = await screen.findByLabelText(/Nombre/);
        await user.clear(firstName);
        await user.type(firstName, "DianaDescartada");
        await user.keyboard("{Escape}");

        expect(screen.queryByRole("heading", { name: "Editar perfil" })).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Editar perfil/ }));

        expect(await screen.findByLabelText(/Nombre/)).toHaveValue(validAthleteUser.nombre);
    });

    it("cerrar cambiar contraseña vacía los campos al reabrir", async () => {
        const user = userEvent.setup();
        render(<AthleteAccountPage />);

        await user.click(await screen.findByRole("button", { name: /Cambiar contraseña/ }));
        await user.type(await screen.findByLabelText(/Contraseña actual/), "texto-descartado");
        await user.keyboard("{Escape}");

        expect(
            screen.queryByRole("heading", { name: "Cambiar contraseña" })
        ).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /Cambiar contraseña/ }));

        expect(await screen.findByLabelText(/Contraseña actual/)).toHaveValue("");
    });
});
