/**
 * organization.spec.ts — El guardado de la empresa solo acepta id, nombre y textos.
 * Contexto: PATCH /organizations/{id} devuelve OrganizationOut. El formulario
 * no usa cupos ni suscripción.
 */

import { describe, expect, it } from "vitest";
import { parseOrgCompanySaved } from "./organization";

describe("parseOrgCompanySaved", () => {
    it("se queda con el nombre y acepta descripción y correo vacíos", () => {
        expect(
            parseOrgCompanySaved({
                id: 44,
                name: "Centro Norte",
                description: null,
                billing_email: null,
                max_trainers: 10,
                subscription_tier: "free",
            }),
        ).toEqual({
            id: 44,
            name: "Centro Norte",
            description: null,
            billing_email: null,
        });
    });

    it("rechaza un nombre vacío o un id que no es entero", () => {
        expect(parseOrgCompanySaved({ id: 44, name: "   " })).toBeNull();
        expect(parseOrgCompanySaved({ id: 1.5, name: "Centro" })).toBeNull();
    });
});
