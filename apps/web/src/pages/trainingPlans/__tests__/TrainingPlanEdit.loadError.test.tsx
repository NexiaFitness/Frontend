/**
 * TrainingPlanEdit.loadError.test.tsx — El editor clasifica el fallo de carga del plan.
 *
 * Contexto: un 403 no es un fallo transitorio. La pantalla usa el mismo aviso que la ficha.
 * Un 500 sigue ofreciendo reintentar.
 *
 * @author Frontend Team
 * @since v9.2.2
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { AUTH_CONFIG } from "@nexia/shared/config/constants";
import { render, screen, waitFor } from "@/test-utils/render";
import { server } from "@/test-utils/utils/msw";
import { validTrainerUser } from "@/test-utils/fixtures/auth/users";
import { TrainingPlanEdit } from "../TrainingPlanEdit";

const params = { id: "657" };

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
    return { ...actual, useParams: () => params };
});

const trainer = {
    auth: {
        user: validTrainerUser,
        token: "test-token",
        isAuthenticated: true,
        isLoading: false,
        error: null,
        activeOrgId: 43,
        orgRole: "trainer" as const,
    },
};

function renderEdit() {
    return render(<TrainingPlanEdit />, {
        initialEntries: ["/dashboard/training-plans/657/edit"],
        initialState: trainer,
    });
}

describe("TrainingPlanEdit cuando el plan no carga", () => {
    beforeEach(() => {
        server.resetHandlers();
        localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, "test-token");
        server.use(
            http.get("*/trainers/profile", () =>
                HttpResponse.json({ id: 38, nombre: "Leo", apellidos: "Portal" }),
            ),
        );
    });

    it("un 403 dice que no hay permiso y no abre el formulario", async () => {
        server.use(
            http.get("*/training-plans/:planId", () =>
                HttpResponse.json(
                    { detail: "Acceso denegado: recurso fuera del contexto activo." },
                    { status: 403 },
                ),
            ),
        );

        renderEdit();

        expect(await screen.findByRole("heading", { name: "Sin permiso para este plan" })).toBeInTheDocument();
        expect(screen.getByText("No tienes acceso a este plan de entrenamiento.")).toBeInTheDocument();
        expect(screen.queryByText(/intenta nuevamente/i)).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
        expect(screen.queryByText("Editar planificación")).not.toBeInTheDocument();
    });

    it("un 500 ofrece reintentar", async () => {
        server.use(
            http.get("*/training-plans/:planId", () =>
                HttpResponse.json({ detail: "Error" }, { status: 500 }),
            ),
        );

        renderEdit();

        await waitFor(() => {
            expect(screen.getByRole("heading", { name: "No se pudo cargar el plan" })).toBeInTheDocument();
        });
        expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Sin permiso para este plan" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
    });
});
