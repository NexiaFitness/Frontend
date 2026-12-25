/**
 * NexiaFilterBar.test.tsx — Buscador, segmento, selector, limpiar y recuento.
 * Contexto: F1-UI0. La barra es controlada: este test guarda el valor en el propio caso.
 * Notas de mantenimiento: no cubre la sincronización con la URL. Eso es del hook de la pantalla.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useState } from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { NexiaFilterBar } from "../NexiaFilterBar";

function FilterHarness({
    onSegment,
    onTrainer,
    onClear,
}: {
    onSegment: (id: string) => void;
    onTrainer: (value: string) => void;
    onClear: () => void;
}) {
    const [query, setQuery] = useState("");

    return (
        <NexiaFilterBar
            search={{
                value: query,
                onChange: setQuery,
                label: "Buscar por nombre",
                placeholder: "Nombre del cliente",
            }}
            segments={{
                ariaLabel: "Vista de clientes",
                value: "todos",
                onChange: onSegment,
                items: [
                    { id: "todos", label: "Todos" },
                    { id: "atencion", label: "Requieren atención" },
                    { id: "sin", label: "Sin entrenador" },
                ],
            }}
            selects={[
                {
                    id: "entrenador",
                    label: "Entrenador",
                    value: "",
                    onChange: onTrainer,
                    placeholder: "Todos",
                    options: [{ value: "ana", label: "Ana" }],
                },
            ]}
            onClear={onClear}
            resultLabel="23 clientes"
        />
    );
}

describe("NexiaFilterBar", () => {
    it("escribe, cambia el segmento, elige un selector, limpia y anuncia el recuento", async () => {
        const onSegment = vi.fn();
        const onTrainer = vi.fn();
        const onClear = vi.fn();
        const user = userEvent.setup();

        render(<FilterHarness onSegment={onSegment} onTrainer={onTrainer} onClear={onClear} />);

        await user.type(screen.getByRole("searchbox", { name: "Buscar por nombre" }), "Ana");
        expect(screen.getByRole("searchbox", { name: "Buscar por nombre" })).toHaveValue("Ana");

        await user.click(screen.getByRole("tab", { name: "Sin entrenador" }));
        expect(onSegment).toHaveBeenCalledWith("sin");

        await user.click(screen.getByRole("button", { name: "Filtros" }));
        expect(screen.getByRole("button", { name: "Entrenador" })).toHaveClass("min-h-touch");
        await user.click(screen.getByRole("button", { name: "Entrenador" }));
        await user.click(screen.getByRole("option", { name: "Ana" }));
        expect(onTrainer).toHaveBeenCalledWith("ana");

        await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
        expect(onClear).toHaveBeenCalledTimes(1);

        expect(screen.getByText("23 clientes")).toHaveAttribute("aria-live", "polite");
    });
});
