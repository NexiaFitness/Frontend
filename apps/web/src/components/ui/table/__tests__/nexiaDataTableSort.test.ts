/**
 * nexiaDataTableSort.test.ts — Orden, ancla, detalle y aria-sort de la tabla.
 */

import { describe, expect, it } from "vitest";
import {
    anchorColumnId,
    ariaSort,
    nextDirection,
    sortNexiaDataTableRows,
    tertiaryColumns,
} from "../nexiaDataTableSort";
import type { NexiaDataTableColumn } from "../nexiaDataTableTypes";

interface Row {
    name: string;
    score: number;
}

const columns: NexiaDataTableColumn<Row>[] = [
    { id: "name", header: "Nombre", priority: 1, sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
    { id: "score", header: "Puntos", priority: 2, sortable: true, sortValue: (row) => row.score, cell: (row) => String(row.score) },
    { id: "extra", header: "Extra", priority: 3, cell: () => "x" },
];

describe("nexiaDataTableSort", () => {
    it("alterna asc y desc en la misma columna", () => {
        expect(nextDirection(null, "name")).toBe("asc");
        expect(nextDirection({ columnId: "name", direction: "asc" }, "name")).toBe("desc");
        expect(nextDirection({ columnId: "name", direction: "desc" }, "name")).toBe("asc");
        expect(nextDirection({ columnId: "score", direction: "asc" }, "name")).toBe("asc");
    });

    it("elige la columna de prioridad 1 como ancla", () => {
        expect(anchorColumnId(columns)).toBe("name");
        expect(anchorColumnId([])).toBeUndefined();
    });

    it("separa las columnas de prioridad 3", () => {
        expect(tertiaryColumns(columns).map((column) => column.id)).toEqual(["extra"]);
    });

    it("expone aria-sort solo en columnas ordenables", () => {
        expect(ariaSort({ columnId: "name", direction: "asc" }, "name", true)).toBe("ascending");
        expect(ariaSort({ columnId: "name", direction: "desc" }, "name", true)).toBe("descending");
        expect(ariaSort({ columnId: "name", direction: "asc" }, "score", true)).toBe("none");
        expect(ariaSort({ columnId: "name", direction: "asc" }, "extra", false)).toBeUndefined();
    });

    it("ordena en cliente por el sortValue de la columna", () => {
        const rows = [
            { name: "Bruno", score: 2 },
            { name: "Alba", score: 8 },
        ];
        expect(sortNexiaDataTableRows(rows, columns, { columnId: "name", direction: "asc" }).map((row) => row.name)).toEqual([
            "Alba",
            "Bruno",
        ]);
        expect(sortNexiaDataTableRows(rows, columns, { columnId: "score", direction: "desc" }).map((row) => row.score)).toEqual([
            8, 2,
        ]);
        expect(sortNexiaDataTableRows(rows, columns, null)).toEqual(rows);
    });
});
