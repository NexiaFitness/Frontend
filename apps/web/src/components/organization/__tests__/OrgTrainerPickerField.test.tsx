/**
 * OrgTrainerPickerField.test.tsx — La lista de entrenadores dice por qué no se puede elegir.
 * Contexto: con un centro sin más entrenadores, la ventana hablaba de una búsqueda que nadie hizo.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrgTrainerPickerField } from "../OrgTrainerPickerField";

const PROMPT = "Elige un entrenador.";
const NOBODY = "No hay otro entrenador disponible. Invita a uno o dale acceso desde Equipo.";
const people = (count: number) =>
    Array.from({ length: count }, (_, index) => ({ value: index + 1, label: `Entrenador ${index + 1}` }));

function show(
    options: { value: number; label: string }[],
    unavailable: [number, string][] = [],
    extra: { reading?: boolean; trainerId?: number } = {},
) {
    const onChoose = vi.fn();
    render(
        <OrgTrainerPickerField
            legend="Nuevo entrenador"
            options={options}
            unavailable={new Map(unavailable)}
            trainerId={extra.trainerId ?? null}
            reading={extra.reading}
            prompt={PROMPT}
            disabled={false}
            onChoose={onChoose}
        />,
    );
    return onChoose;
}

describe("OrgTrainerPickerField", () => {
    it("sin entrenadores lo dice y explica qué hacer", () => {
        show([]);
        expect(screen.getByText(NOBODY)).toBeInTheDocument();
        expect(screen.queryByText("No hay entrenadores con ese nombre.")).not.toBeInTheDocument();
        expect(screen.queryByText(PROMPT)).not.toBeInTheDocument();
    });

    it("si nadie se puede elegir, no pide que elijas y da el motivo de cada uno", () => {
        show(people(1), [[1, "Ya lo lleva."]]);
        expect(screen.getByText(NOBODY)).toBeInTheDocument();
        expect(screen.getByRole("radio", { name: /Entrenador 1/ })).toBeDisabled();
        expect(screen.getByText("Ya lo lleva.")).toBeInTheDocument();
    });

    it("mientras se leen no dice que no hay nadie", () => {
        show([], [], { reading: true });
        expect(screen.getByRole("status")).toHaveTextContent("Buscando entrenadores…");
        expect(screen.queryByText(NOBODY)).not.toBeInTheDocument();
    });

    it("con muchos se puede buscar, y elegir devuelve a esa persona", () => {
        const onChoose = show(people(8));
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
        expect(screen.getByText("No hay entrenadores con ese nombre.")).toBeInTheDocument();
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "entrenador 8" } });
        fireEvent.click(screen.getByRole("radio", { name: /Entrenador 8/ }));
        expect(onChoose).toHaveBeenCalledWith(8);
    });

    it("con pocos no hay buscador", () => {
        show(people(3));
        expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    });
});
