/**
 * SessionConstructor.remove.test.tsx — «Eliminar ejercicio» quita el elegido y pregunta antes.
 */

import { useState } from "react";
import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { SessionConstructor } from "../SessionConstructor";
import { createSingleSetConstructorRow } from "../constructor";
import type { ConstructorRow } from "../constructorTypes";

const BLOCK_TYPES = [
    { id: 1, name: "Fuerza máxima", is_predefined: true, is_active: true },
] as unknown as React.ComponentProps<typeof SessionConstructor>["blockTypes"];

function rowWith(id: string, name: string | null): ConstructorRow {
    const base = createSingleSetConstructorRow(1);
    return {
        ...base,
        id,
        blockInstanceId: "bloque-1",
        exercises: name
            ? [{ id: `ex-${id}`, exerciseId: 10, exerciseName: name, plannedReps: "10", repsTipo: "reps" }]
            : [],
    } as ConstructorRow;
}

function Harness({ initial }: { initial: ConstructorRow[] }) {
    const [rows, setRows] = useState(initial);
    return (
        <SessionConstructor
            rows={rows}
            blockTypes={BLOCK_TYPES}
            onRowsChange={setRows}
            onAddExerciseRequest={() => undefined}
        />
    );
}

describe("SessionConstructor — eliminar ejercicio", () => {
    it("con varios ejercicios deja elegir cuál y no toca los demás", async () => {
        const user = userEvent.setup();
        render(<Harness initial={[rowWith("a", "Sentadilla"), rowWith("b", "Press banca")]} />);

        await user.click(screen.getByRole("button", { name: "Eliminar ejercicio" }));
        const dialog = screen.getByRole("dialog");
        const confirm = within(dialog).getByRole("button", { name: "Eliminar" });
        expect(confirm).toBeDisabled();

        await user.click(within(dialog).getByRole("radio", { name: "Sentadilla" }));
        await user.click(confirm);

        expect(screen.queryByText("Sentadilla")).not.toBeInTheDocument();
        expect(screen.getByText("Press banca")).toBeInTheDocument();
    });

    it("la papelera de la tarjeta pregunta, y cancelar no borra", async () => {
        const user = userEvent.setup();
        render(<Harness initial={[rowWith("a", "Sentadilla")]} />);

        await user.click(screen.getByRole("button", { name: "Eliminar serie" }));
        await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));
        expect(screen.getByText("Sentadilla")).toBeInTheDocument();
    });

    it("una fila sin ejercicio se quita sin preguntar", async () => {
        const user = userEvent.setup();
        render(<Harness initial={[rowWith("a", null)]} />);

        await user.click(screen.getByRole("button", { name: "Eliminar ejercicio" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Eliminar serie" })).not.toBeInTheDocument();
    });
});
