/**
 * validation.spec.ts — Contrato del alta: una contraseña, empresa solo en centro.
 * Contexto: validateRegisterForm lo consume RegisterForm. Reset y cambio no entran aquí.
 * @author Frontend Team
 * @since v6.2.2
 */

import { describe, expect, it } from "vitest";
import { validateRegisterForm } from "./validation";

const trainer = {
    email: "ana@nexia.dev",
    password: "Clave.123",
    nombre: "Ana",
    apellidos: "Sol",
    role: "trainer",
};

describe("validateRegisterForm", () => {
    it("accepts a trainer without confirming the password", () => {
        expect(validateRegisterForm(trainer).isValid).toBe(true);
    });

    it("requires the company name only in center mode", () => {
        const missing = validateRegisterForm({
            ...trainer,
            work_mode: "center",
            organization_name: "  ",
        });
        expect(missing.isValid).toBe(false);
        expect(missing.errors.organization_name).toBe(
            "El nombre de la empresa es obligatorio"
        );

        const named = validateRegisterForm({
            ...trainer,
            work_mode: "center",
            organization_name: "Centro Norte",
        });
        expect(named.isValid).toBe(true);
    });
});
