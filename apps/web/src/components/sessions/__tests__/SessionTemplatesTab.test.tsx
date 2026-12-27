import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const deleteTemplate = vi.fn();
const listQuery = vi.fn();
vi.mock("@nexia/shared/api/sessionProgrammingApi", () => ({
    useGetSessionTemplatesQuery: (...args: unknown[]) => listQuery(...args),
    useDeleteSessionTemplateMutation: () => [deleteTemplate, { isLoading: false }],
}));
vi.mock("@/components/ui/feedback", async (original) => ({
    ...(await original<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: vi.fn(), showError: vi.fn() }),
}));

import { SessionTemplatesTab } from "../SessionTemplatesTab";

const mine = { id: 1, trainer_id: 7, name: "Torso A", session_type: "strength", estimated_duration: 60, usage_count: 1 };
const other = { id: 2, trainer_id: 8, name: "Pierna B", session_type: "cardio", estimated_duration: null, usage_count: 0 };

function renderTab() {
    return render(
        <MemoryRouter>
            <SessionTemplatesTab trainerId={7} />
        </MemoryRouter>,
    );
}

describe("SessionTemplatesTab", () => {
    beforeEach(() => {
        deleteTemplate.mockReset().mockReturnValue({ unwrap: () => Promise.resolve({}) });
        listQuery.mockReset().mockReturnValue({ data: { items: [mine, other], total: 2 }, isLoading: false });
    });

    it("escribe el tipo en español y solo deja borrar las propias", () => {
        renderTab();
        expect(screen.getByText("Fuerza · 60 min · usada 1 vez")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Eliminar plantilla Torso A" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Eliminar plantilla Pierna B" })).not.toBeInTheDocument();
    });

    it("borra solo después de confirmar", async () => {
        renderTab();
        fireEvent.click(screen.getByRole("button", { name: "Eliminar plantilla Torso A" }));
        expect(deleteTemplate).not.toHaveBeenCalled();
        expect(screen.getByText(/Las sesiones que ya creaste con ella no cambian/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
        await waitFor(() => expect(deleteTemplate).toHaveBeenCalledWith(1));
    });
});
