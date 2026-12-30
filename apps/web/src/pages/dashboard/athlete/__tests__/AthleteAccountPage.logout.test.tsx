/**
 * AthleteAccountPage.logout.test.tsx — Cerrar sesión pide confirmación.
 * Contexto: la fila destructiva de Mi cuenta no debe cerrar la sesión al primer toque.
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { render } from "@/test-utils/render";
import { server } from "@/test-utils/utils/msw";
import { clearReduxMocks, setAuthenticatedUser } from "@/test-utils/mocks";
import { validAthleteUser } from "@/test-utils/fixtures/auth";
import { AthleteAccountPage } from "@/pages/dashboard/athlete/AthleteAccountPage";

describe("AthleteAccountPage logout", () => {
    beforeEach(() => {
        clearReduxMocks();
        HTMLElement.prototype.scrollTo = () => {};
        server.use(http.get("*/clients/profile", () => HttpResponse.json({})));
        setAuthenticatedUser(validAthleteUser);
    });

    it("no muestra Créditos", async () => {
        render(<AthleteAccountPage />);

        expect(await screen.findByRole("button", { name: /Editar perfil/ })).toBeInTheDocument();
        expect(screen.queryByText(/Créditos/)).not.toBeInTheDocument();
    });

    it("pide confirmación y Cancelar deja la sesión abierta", async () => {
        const user = userEvent.setup();
        render(<AthleteAccountPage />);

        await user.click(await screen.findByRole("button", { name: /Cerrar sesión/ }));

        expect(await screen.findByRole("heading", { name: "¿Cerrar sesión?" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Cancelar" }));

        expect(screen.queryByRole("heading", { name: "¿Cerrar sesión?" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Cerrar sesión/ })).toBeInTheDocument();
    });
});
