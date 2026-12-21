/**
 * adminOrganizationsPresentation.test.ts — Etiquetas de plan y facturación.
 */

import { describe, expect, it } from "vitest";
import {
    billingLabel,
    gymCountLabel,
    subscriptionTierLabel,
} from "@/components/admin/organizations/adminOrganizationsPresentation";

describe("adminOrganizationsPresentation labels", () => {
    it("traduce el plan free y deja otros planes tal cual", () => {
        expect(subscriptionTierLabel("free")).toBe("Gratuito");
        expect(subscriptionTierLabel("FREE")).toBe("Gratuito");
        expect(subscriptionTierLabel("pro")).toBe("pro");
    });

    it("traduce el estado de facturación free", () => {
        expect(billingLabel("free")).toBe("Gratuito");
        expect(billingLabel("active")).toBe("Activo");
        expect(billingLabel("expired")).toBe("Caducado");
    });

    it("concuerda el recuento de gimnasios", () => {
        expect(gymCountLabel(0)).toBe("0 gimnasios");
        expect(gymCountLabel(1)).toBe("1 gimnasio");
        expect(gymCountLabel(2)).toBe("2 gimnasios");
    });
});
