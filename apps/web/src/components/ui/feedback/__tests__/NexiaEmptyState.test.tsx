/**
 * NexiaEmptyState.test.tsx — Título, texto y acción del vacío genérico.
 * Contexto: F1-UI0. La acción la aporta quien llama.
 * Notas de mantenimiento: no cubre EmptyState ni AthleteEmptyState.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaEmptyState } from "../NexiaEmptyState";

describe("NexiaEmptyState", () => {
    it("muestra el título, el texto y ejecuta la acción", async () => {
        const onAction = vi.fn();
        const user = userEvent.setup();

        render(
            <NexiaEmptyState
                title="Todo en orden"
                description="Ningún cliente necesita atención ahora."
                action={
                    <Button type="button" variant="ghost-primary" onClick={onAction}>
                        Limpiar filtros
                    </Button>
                }
            />,
        );

        expect(screen.getByRole("heading", { name: "Todo en orden" })).toBeInTheDocument();
        expect(screen.getByText("Ningún cliente necesita atención ahora.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
        expect(onAction).toHaveBeenCalledTimes(1);
    });

    it("admite la densidad compacta", () => {
        render(<NexiaEmptyState title="Sin resultados" density="compact" />);

        expect(screen.getByRole("heading", { name: "Sin resultados" })).toBeInTheDocument();
    });
});
