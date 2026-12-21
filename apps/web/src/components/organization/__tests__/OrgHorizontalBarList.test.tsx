/**
 * OrgHorizontalBarList.test.tsx — La lista pinta NexiaProgressBar al máximo de la fila.
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OrgHorizontalBarList } from "../OrgHorizontalBarList";
import { orgBarSharePercent } from "../orgHorizontalBarShare";

describe("orgBarSharePercent", () => {
    it("el mayor de la lista ocupa la barra entera", () => {
        expect(orgBarSharePercent(10, 10)).toBe(100);
        expect(orgBarSharePercent(8, 10)).toBe(80);
    });

    it("sin máximo no inventa ancho", () => {
        expect(orgBarSharePercent(4, 0)).toBe(0);
    });
});

describe("OrgHorizontalBarList", () => {
    it("sin filas muestra el vacío", () => {
        render(<OrgHorizontalBarList rows={[]} empty="Ningún entrenador tiene clientes en este periodo." />);
        expect(screen.getByText("Ningún entrenador tiene clientes en este periodo.")).toBeTruthy();
        expect(screen.queryByRole("progressbar")).toBeNull();
    });

    it("cada fila es una barra premium proporcional al mayor", () => {
        render(
            <OrgHorizontalBarList
                rows={[
                    { label: "Alba Norte", value: 10 },
                    { label: "Bruno Norte", value: 8 },
                ]}
                empty="vacío"
            />,
        );
        const bars = screen.getAllByRole("progressbar");
        expect(bars).toHaveLength(2);
        expect(bars[0]).toHaveAttribute("aria-valuenow", "100");
        expect(bars[0]).toHaveAttribute("aria-label", "Alba Norte: 10");
        expect(bars[1]).toHaveAttribute("aria-valuenow", "80");
        expect(bars[1]).toHaveAttribute("aria-label", "Bruno Norte: 8");
        expect(screen.getByText("10")).toBeTruthy();
        expect(screen.getByText("8")).toBeTruthy();
    });
});
