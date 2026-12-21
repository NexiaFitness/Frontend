import { describe, expect, it } from "vitest";
import { paginationWindow } from "../paginationPresentation";

describe("paginationWindow", () => {
    it("lista todas las páginas cuando hay siete o menos", () => {
        expect(paginationWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it("en un listado largo muestra extremos, entorno y elipsis", () => {
        expect(paginationWindow(1, 71)).toEqual([1, 2, 3, 4, "ellipsis", 71]);
        expect(paginationWindow(10, 71)).toEqual([
            1,
            "ellipsis",
            9,
            10,
            11,
            "ellipsis",
            71,
        ]);
        expect(paginationWindow(71, 71)).toEqual([
            1,
            "ellipsis",
            68,
            69,
            70,
            71,
        ]);
    });
});
