/**
 * NexiaKpiCard.test.tsx — Cifra, meta y tono del KPI compartido (paridad entrenador).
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
        expect(screen.getByText("76 %")).toHaveClass("text-foreground");
        expect(screen.getByText("de 62 clientes con datos")).toBeInTheDocument();
        const article = screen.getByText("76 %").closest("article");
        expect(article?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
        expect(article?.querySelector("svg")).toHaveClass("h-5", "w-5");
        expect(article?.querySelector("svg")?.parentElement).toHaveClass(
            "max-sm:hidden",
            "sm:absolute",
            "sm:top-6",
            "sm:right-4",
        );
    });

    it("deja el número en primer plano con tono neutro", () => {
        render(<NexiaKpiCard label="Clientes activos" value="84" />);

        expect(screen.getByText("84")).toHaveClass("text-foreground");
    });

    it("estira en rejilla y arranca el texto arriba, con sitio para el icono", () => {
        render(<NexiaKpiCard label="Clientes activos" value="84" icon={Users} />);

        const article = screen.getByText("84").closest("article");
        expect(article).toHaveClass("h-full", "justify-start");
        expect(screen.getByText("Clientes activos").parentElement).toHaveClass("sm:pr-14");
    });
});
