/**
 * AthletePrescriptionExpandTable.test.tsx — Cada celda de datos lleva key estable.
 */

import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { AthletePrescriptionExpandTable } from "../AthletePrescriptionExpandTable";

describe("AthletePrescriptionExpandTable", () => {
    it("pinta una fila con celdas de datos sin perder columnas", () => {
        const { getByText, getAllByRole } = render(
            <AthletePrescriptionExpandTable
                rowColumnLabel="Serie"
                rows={[
                    {
                        rowKey: "set-1",
                        rowLabel: "1",
                        reps: "8",
                        load: "42,5 kg",
                        effort: "7",
                        rest: "90 s",
                    },
                ]}
            />,
        );

        expect(getByText("42,5 kg")).toBeTruthy();
        expect(getAllByRole("cell")).toHaveLength(5);
    });
});
