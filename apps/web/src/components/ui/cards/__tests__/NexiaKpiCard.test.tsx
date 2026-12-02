/**
 * NexiaKpiCard.test.tsx — Cifra, meta y tono del indicador genérico.
 * Contexto: F1-UI0. Comprueba que el tono llega al número y que el icono no es un control.
 * Notas de mantenimiento: no cubre el KPICard del entrenador.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { Users } from "lucide-react";
import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { NexiaKpiCard } from "../NexiaKpiCard";

describe("NexiaKpiCard", () => {
    it("muestra la cifra, la etiqueta y la meta", () => {
        render(
            <NexiaKpiCard
                label="Cumplimiento medio (28 días)"
                value="76 %"
                meta="de 62 clientes con datos"
                tone="success"
                icon={Users}
            />,
        );

        expect(screen.getByText("Cumplimiento medio (28 días)")).toBeInTheDocument();
        expect(screen.getByText("76 %")).toHaveClass("text-success");
        expect(screen.getByText("de 62 clientes con datos")).toBeInTheDocument();
        expect(screen.getByText("76 %").closest("article")?.querySelector("svg")).toHaveAttribute(
            "aria-hidden",
            "true",
        );
    });

    it("deja el número en primer plano cuando el tono es neutro", () => {
        render(<NexiaKpiCard label="Clientes activos" value="84" />);

        expect(screen.getByText("84")).toHaveClass("text-foreground");
    });
});
