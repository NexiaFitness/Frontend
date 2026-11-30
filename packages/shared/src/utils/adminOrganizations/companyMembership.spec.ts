import { describe, expect, it } from "vitest";
import { canRemoveCompanyMembership } from "./companyMembership";

describe("canRemoveCompanyMembership", () => {
    it("permite quitar un puesto activo de una empresa", () => {
        expect(
            canRemoveCompanyMembership({ is_personal: false }, { is_active: true })
        ).toBe(true);
    });

    it("no quita el puesto del espacio personal ni uno ya inactivo", () => {
        expect(
            canRemoveCompanyMembership({ is_personal: true }, { is_active: true })
        ).toBe(false);
        expect(
            canRemoveCompanyMembership({ is_personal: false }, { is_active: false })
        ).toBe(false);
    });
});
