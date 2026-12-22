/**
 * OrgCompareTable.test.tsx — Elegir en la tabla, comparar de 2 a 4 y volver.
 * Contexto: la selección confirmada vive en la URL; los enlaces conservan solo el periodo.
 * @author Frontend Team
 * @since 2026-12-22
 */

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { OrgCompare } from "@nexia/shared";
import { OrgCompareTable } from "../OrgCompareTable";
import { clientChange, compareRow, compareTable } from "./orgStatisticsFixtures";

// El setup común sustituye el router; aquí la URL es lo que se prueba.
vi.mock("react-router-dom", () => vi.importActual<typeof import("react-router-dom")>("react-router-dom"));

const five: OrgCompare = compareTable({
    rows: ["Este", "Norte", "Oeste", "Sur", "Valle"].map((name, index) =>
        compareRow({
            id: index + 1,
            name: `Centro ${name}`,
            compliance_completed: name === "Sur" ? 39 : 80,
            client_change: clientChange(name === "Sur" ? { net: -2, paused: 2 } : {}),
        }),
    ),
});

function Search() {
    return <output data-testid="search">{useLocation().search}</output>;
}

function show(table: OrgCompare, path = "/", gymId?: number) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <OrgCompareTable row={table} status="ready" error={undefined} onRetry={() => undefined} gymId={gymId} />
            <Search />
        </MemoryRouter>,
    );
}

const search = () => screen.getByTestId("search").textContent;
const grid = () => within(screen.getByRole("table"));

describe("OrgCompareTable", () => {
    it("se eligen de 2 a 4 en la propia tabla y la comparación queda en la URL", async () => {
        const user = userEvent.setup();
        show(five);
        await user.click(screen.getByRole("button", { name: "Comparar centros" }));
        const confirm = screen.getByRole("button", { name: "Ver comparación" });
        expect(confirm).toBeDisabled();
        await user.click(grid().getByRole("checkbox", { name: "Centro Sur" }));
        expect(confirm).toBeDisabled();
        await user.click(grid().getByRole("checkbox", { name: "Centro Este" }));
        await user.click(grid().getByRole("checkbox", { name: "Centro Norte" }));
        await user.click(grid().getByRole("checkbox", { name: "Centro Oeste" }));
        expect(grid().getByRole("checkbox", { name: "Centro Valle" })).toBeDisabled();
        expect(search()).toBe("");
        await user.click(confirm);
        expect(search()).toBe("?centros=4-1-2-3");
        expect(screen.getByRole("heading", { name: "Comparar centros (4)" })).toBeInTheDocument();
    });

    it("compara en orden alfabético, con base, clientes y solo el límite en color", () => {
        show(five, "/?centros=4-1");
        const heads = grid().getAllByRole("columnheader").map((head) => head.textContent);
        expect(heads[0]).toContain("Centro Este");
        expect(heads[1]).toContain("Centro Sur");
        expect(heads[1]).toContain("18 clientes · −2 · 2 en pausa");
        const compliance = grid().getByRole("row", { name: /^Cumplimiento/ });
        expect(compliance).toHaveTextContent("39 de 100");
        expect(within(compliance).getByText("39 %").className).toMatch(/destructive/);
        expect(within(compliance).getByText("80 %").className).toContain("text-foreground");
    });

    it("al quedar uno solo, o al cerrar, vuelve la tabla y la URL se limpia", async () => {
        const user = userEvent.setup();
        show(five, "/?rango=3m&centros=1-4");
        await user.click(grid().getByRole("button", { name: "Quitar Centro Sur de la comparación" }));
        expect(search()).toBe("?rango=3m");
        expect(screen.getByRole("button", { name: "Comparar centros" })).toBeInTheDocument();
    });

    it("un enlace con un centro que ya no está no rompe la página", () => {
        show(five, "/?centros=1-99");
        expect(screen.getByRole("button", { name: "Comparar centros" })).toBeInTheDocument();
    });

    it("con una sola fila no hay nada que comparar", () => {
        show(compareTable({ rows: [compareRow()] }));
        expect(screen.queryByRole("button", { name: /Comparar/ })).not.toBeInTheDocument();
    });

    it("al entrar en un centro se lleva el periodo y deja los filtros de empresa", () => {
        show(five, "/?rango=3m&centro=9&entrenador=3&centros=1");
        expect(grid().getByRole("link", { name: "Centro Norte" })).toHaveAttribute(
            "href",
            "/dashboard/org/centros/2/estadisticas?rango=3m",
        );
    });

    it("un centro archivado conserva su fila, lo dice y no enlaza", () => {
        show(compareTable({ rows: [compareRow(), compareRow({ id: 2, name: "Centro Sur", archived: true })] }));
        expect(grid().getByText("Centro Sur (archivado)")).toBeInTheDocument();
        expect(grid().queryByRole("link", { name: /Centro Sur/ })).not.toBeInTheDocument();
    });

    it("un entrenador abre sus clientes en el centro donde se mira", () => {
        show(compareTable({ subject: "trainers", rows: [compareRow({ id: 7, name: "Alba" })] }), "/", 40);
        expect(grid().getByRole("link", { name: "Alba" })).toHaveAttribute(
            "href",
            "/dashboard/org/centros/40/clients?entrenador=7",
        );
    });

    it("en móvil cada cifra lleva su nombre", () => {
        show(five);
        const list = within(screen.getByRole("list", { name: "Centros" }));
        expect(list.getAllByText("Cumplimiento")).toHaveLength(5);
        expect(list.getAllByText("Clientes")).toHaveLength(5);
    });

    it("con más de dos causas el desglose tiene su sitio", () => {
        const many = clientChange({ net: 1, joined: 2, assigned: 1, paused: 2 });
        show(compareTable({ rows: [compareRow({ client_change: many }), compareRow({ id: 2, name: "Centro Sur" })] }));
        expect(grid().getByText("+1")).toBeInTheDocument();
        expect(grid().getByText("+1 · 2 altas, 1 asignado, 2 en pausa")).toBeInTheDocument();
    });
});
