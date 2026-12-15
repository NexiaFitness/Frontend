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

    it("centra el texto y deja el icono en la esquina", () => {
        render(<NexiaKpiCard label="Clientes activos" value="84" icon={Users} center />);

        const article = screen.getByText("84").closest("article");
        expect(article).toHaveClass("justify-center");
        expect(article).not.toHaveClass("justify-start");
        expect(article?.querySelector("svg")?.parentElement).toHaveClass("sm:absolute", "sm:top-6", "sm:right-4");
    });

    it("deja solo el título cuando la fecha no cabe en una línea", () => {
        render(
            <NexiaKpiCard
                label="Cumplimiento"
                value="Sin datos"
                caption="Últimos 28 días · 17 nov – 14 dic"
                captionCompact="Últimos 28 días"
            />,
        );

        const title = screen.getByText("Últimos 28 días");
        expect(title.parentElement).toHaveClass("[container-type:inline-size]");
        expect(title).toHaveClass("[@container(min-width:13rem)]:hidden");
        expect(screen.getByText("Últimos 28 días · 17 nov – 14 dic")).toHaveClass(
            "hidden",
            "[@container(min-width:13rem)]:inline",
        );
    });

    it("pide más ancho si la fecha lleva el año en los dos lados", () => {
        render(
            <NexiaKpiCard
                label="Cumplimiento"
                value="Sin datos"
                caption="Últimos 28 días · 20 dic 2026 – 16 ene 2027"
                captionCompact="Últimos 28 días"
            />,
        );

        expect(screen.getByText("Últimos 28 días")).toHaveClass("[@container(min-width:17rem)]:hidden");
        expect(screen.getByText("Últimos 28 días · 20 dic 2026 – 16 ene 2027")).toHaveClass(
            "hidden",
            "[@container(min-width:17rem)]:inline",
        );
    });
});
