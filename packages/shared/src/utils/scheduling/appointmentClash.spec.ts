/**
 * appointmentClash.spec.ts — El aviso dice a qué hora está la otra cita y con quién.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import { appointmentClashText } from "./appointmentClash";

const at = (start: string, end: string, client_name: string | null = null) => ({
    start_time: `${start}:00`,
    end_time: `${end}:00`,
    client_name,
});

describe("appointmentClashText", () => {
    it("sin citas no hay aviso", () => {
        expect(appointmentClashText([])).toBeNull();
    });

    it("con una dice sus horas, y el nombre si se tiene", () => {
        expect(appointmentClashText([at("12:00", "13:00")])).toBe("Se solapa con otra cita tuya, de 12:00 a 13:00.");
        expect(appointmentClashText([at("12:00", "13:00", "Lucía Gómez")])).toBe(
            "Se solapa con la cita de Lucía Gómez, de 12:00 a 13:00.",
        );
    });

    it("con varias las dice todas, por hora", () => {
        expect(appointmentClashText([at("12:00", "13:00", "Lucía Gómez"), at("11:00", "12:00")])).toBe(
            "Se solapa con 2 citas: de 11:00 a 12:00 y de 12:00 a 13:00 (Lucía Gómez).",
        );
    });
});
