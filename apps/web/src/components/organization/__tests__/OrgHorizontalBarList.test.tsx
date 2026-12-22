/**
 * OrgHorizontalBarList.test.tsx — La pista es visual. La cifra accesible es el número.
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

    it("enseña el conteo y no anuncia la pista como un porcentaje", () => {
        render(
            <OrgHorizontalBarList
                rows={[
                    { label: "Mudanza", value: 10 },
                    { label: "Precio", value: 8 },
                ]}
                empty="vacío"
            />,
        );
        expect(screen.queryByRole("progressbar")).toBeNull();
        expect(screen.getByText("Mudanza")).toBeTruthy();
        expect(screen.getByText("Precio")).toBeTruthy();
        expect(screen.getByText("10")).toBeTruthy();
        expect(screen.getByText("8")).toBeTruthy();
    });
});
