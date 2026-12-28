/**
 * EditTemplateSessionPage.test.tsx — Salir del editor de sesión de plantilla.
 *
 * Contexto: antes los cambios sin guardar se perdían sin preguntar.
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EditTemplateSessionPage } from "../EditTemplateSessionPage";

// El setup global simula el router; aquí hace falta el real para probar el bloqueo de salida.
vi.unmock("react-router-dom");

const SESSION = {
    id: 4,
    session_name: "Torso A",
    session_type: "strength",
    program_week: 1,
    day_of_week: 3,
    planned_duration: null,
    planned_intensity: null,
    planned_volume: null,
    notes: null,
    blocks: [],
};

vi.mock("@nexia/shared/api/templateProgramApi", () => ({
    useGetTemplateProgramSessionQuery: () => ({ data: SESSION, isLoading: false, isError: false }),
    useUpdateTemplateProgramSessionMutation: () => [vi.fn(), { isLoading: false }],
    useReplaceTemplateProgramSessionBlocksMutation: () => [vi.fn(), { isLoading: false }],
}));
vi.mock("@nexia/shared/api/trainingPlansApi", () => ({
    useGetTrainingPlanTemplateQuery: () => ({ data: { name: "QA Hipertrofia Test" } }),
}));

const NAMES = { namesById: new Map<number, string>() };
vi.mock("@nexia/shared/hooks/exercises", () => ({
    useExerciseNamesByIds: () => NAMES,
    useGetExerciseVolumeByIdsQuery: () => ({ data: { exercises: [] }, isLoading: false, isError: false }),
}));

const loadRows = vi.fn();
vi.mock("@/pages/sessionProgramming/useSessionConstructorEditor", () => ({
    useSessionConstructorEditor: () => ({
        rows: [],
        loadRows,
        checkRows: () => true,
        blockTypes: [],
    }),
}));
vi.mock("@/components/sessionProgramming/editor/SessionConstructorSection", () => ({
    SessionConstructorSection: () => <div>constructor</div>,
}));
vi.mock("@/hooks/useScrollDashboardWhenReady", () => ({ useScrollDashboardWhenReady: vi.fn() }));
vi.mock("@/components/ui/feedback", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: vi.fn(), showError: vi.fn(), showWarning: vi.fn() }),
}));

function renderPage() {
    const router = createMemoryRouter(
        [
            {
                path: "/dashboard/training-plans/templates/:templateId/sessions/:sessionId/edit",
                element: <EditTemplateSessionPage />,
            },
            { path: "/dashboard/training-plans/templates/:id/edit", element: <p>editor de plantilla</p> },
            { path: "/dashboard/training-plans/templates/:id", element: <p>ficha de plantilla</p> },
        ],
        { initialEntries: ["/dashboard/training-plans/templates/45/sessions/4/edit"] },
    );
    render(<RouterProvider router={router} />);
}

describe("EditTemplateSessionPage", () => {
    beforeEach(() => vi.clearAllMocks());

    it("dice el día por su nombre", () => {
        renderPage();
        expect(screen.getByText("QA Hipertrofia Test · Semana 1, miércoles")).toBeInTheDocument();
    });

    it("sale sin preguntar si no se ha tocado nada", async () => {
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(await screen.findByText("editor de plantilla")).toBeInTheDocument();
    });

    it("vuelve a la ficha si la sesión se abrió desde ella", async () => {
        const router = createMemoryRouter(
            [
                {
                    path: "/dashboard/training-plans/templates/:templateId/sessions/:sessionId/edit",
                    element: <EditTemplateSessionPage />,
                },
                { path: "/dashboard/training-plans/templates/:id/edit", element: <p>editor de plantilla</p> },
                { path: "/dashboard/training-plans/templates/:id", element: <p>ficha de plantilla</p> },
            ],
            {
                initialEntries: [
                    "/dashboard/training-plans/templates/45",
                    {
                        pathname: "/dashboard/training-plans/templates/45/sessions/4/edit",
                        state: { from: "/dashboard/training-plans/templates/45" },
                    },
                ],
            },
        );
        render(<RouterProvider router={router} />);
        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(await screen.findByText("ficha de plantilla")).toBeInTheDocument();
        expect(screen.queryByText("editor de plantilla")).not.toBeInTheDocument();
    });

    it("pregunta antes de perder los cambios", async () => {
        renderPage();
        fireEvent.change(screen.getByDisplayValue("Torso A"), { target: { value: "Torso B" } });
        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(await screen.findByRole("dialog")).toBeInTheDocument();
        expect(screen.queryByText("editor de plantilla")).not.toBeInTheDocument();
    });
});
