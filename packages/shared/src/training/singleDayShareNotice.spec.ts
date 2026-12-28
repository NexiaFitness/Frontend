import { describe, expect, it } from "vitest";
import { formatSingleDayShareNotice } from "./singleDayShareNotice";

const pec = { name_es: "Pectorales", sets: 15 };
const isq = { name_es: "Isquiotibiales", sets: 15 };

describe("formatSingleDayShareNotice", () => {
    it("un músculo", () => {
        expect(formatSingleDayShareNotice([{ week_ordinal: 1, muscles: [pec] }], 1)).toBe(
            "Pectorales solo sale un día. Serían 15 series en una sesión. Puedes repartirlas en otro día.",
        );
    });

    it("varios músculos con las mismas series", () => {
        expect(formatSingleDayShareNotice([{ week_ordinal: 1, muscles: [pec, isq] }], 1)).toBe(
            "Pectorales e Isquiotibiales solo salen un día. Serían 15 series de cada uno en una sesión. Puedes repartirlas en otro día.",
        );
    });

    it("muchos músculos: nombra tres y cuenta el resto", () => {
        const muscles = [
            pec,
            { name_es: "Dorsales", sets: 15 },
            { name_es: "Cuádriceps", sets: 15 },
            isq,
            { name_es: "Gemelos", sets: 15 },
        ];
        expect(formatSingleDayShareNotice([{ week_ordinal: 1, muscles }], 1)).toContain(
            "Pectorales, Dorsales, Cuádriceps y 2 músculos más solo salen un día.",
        );
    });

    it("si las semanas no coinciden, dice cuál", () => {
        expect(
            formatSingleDayShareNotice(
                [
                    { week_ordinal: 1, muscles: [pec] },
                    { week_ordinal: 2, muscles: [isq] },
                ],
                2,
            ),
        ).toBe(
            "En la semana 1: Pectorales solo sale un día. Serían 15 series en una sesión. Puedes repartirlas en otro día. " +
                "En la semana 2: Isquiotibiales solo sale un día. Serían 15 series en una sesión. Puedes repartirlas en otro día.",
        );
    });

    it("calla si no hay aviso", () => {
        expect(formatSingleDayShareNotice([], 2)).toBeNull();
    });

    it("si solo avisa una semana de varias, dice cuál", () => {
        expect(formatSingleDayShareNotice([{ week_ordinal: 1, muscles: [pec] }], 2)).toBe(
            "En la semana 1: Pectorales solo sale un día. Serían 15 series en una sesión. Puedes repartirlas en otro día.",
        );
    });
});
