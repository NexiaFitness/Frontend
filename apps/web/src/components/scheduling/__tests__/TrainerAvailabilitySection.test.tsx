/**
 * TrainerAvailabilitySection.test.tsx — Si el horario no se guarda, se dice en la pantalla.
 * Contexto: las horas libres salen de aquí. Antes el fallo solo iba a la consola del navegador.
 * @author Frontend Team
 * @since 9.2.0
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const { create, update, remove } = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn(), remove: vi.fn() }));
const SLOT = {
    id: 7, trainer_id: 4, day_of_week: 0, start_time: "09:00:00", end_time: "13:00:00",
    is_recurring: true, is_active: true,
};

vi.mock("@nexia/shared/api/schedulingApi", () => ({
    useGetTrainerAvailabilityQuery: () => ({ data: [SLOT], isLoading: false }),
    useCreateTrainerAvailabilityMutation: () => [create, { isLoading: false }],
    useUpdateTrainerAvailabilityMutation: () => [update, { isLoading: false }],
    useDeleteTrainerAvailabilityMutation: () => [remove, { isLoading: false }],
}));

import { TrainerAvailabilitySection } from "../TrainerAvailabilitySection";

const fails = () => ({ unwrap: () => Promise.reject({ status: 400, data: { detail: "No se puede ahora." } }) });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("TrainerAvailabilitySection", () => {
    beforeEach(() => {
        create.mockReset().mockImplementation(fails);
        update.mockReset().mockImplementation(fails);
        remove.mockReset().mockImplementation(fails);
        render(<TrainerAvailabilitySection trainerId={4} />);
    });

    it("dice por qué no se ha añadido y no cierra el formulario", async () => {
        press("Añadir horario");
        press("Añadir");
        expect(await screen.findByRole("alert")).toHaveTextContent("No se puede ahora.");
        expect(screen.getByRole("button", { name: "Añadir" })).toBeInTheDocument();
    });

    it("dice por qué no se ha cambiado, y se quita al cancelar", async () => {
        press("Editar");
        press("Guardar");
        expect(await screen.findByRole("alert")).toHaveTextContent("No se puede ahora.");
        press("Cancelar");
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("dice por qué no se ha eliminado", async () => {
        press("Eliminar");
        fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" }).at(-1) as HTMLElement);
        expect(await screen.findByText("No se puede ahora.")).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });

    it("no envía un horario que termina antes de empezar", async () => {
        press("Añadir horario");
        fireEvent.change(screen.getByLabelText(/Hasta/), { target: { value: "08:00" } });
        press("Añadir");
        expect(await screen.findByRole("alert")).toHaveTextContent("La hora de fin tiene que ser posterior a la de inicio.");
        expect(create).not.toHaveBeenCalled();
    });
});
