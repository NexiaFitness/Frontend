/**
 * orgBusiness.spec.ts — El alta de empresa exige id, nombre, slug y si es personal.
 * @author Frontend
 * @since 2026-12-03
 */

import { describe, expect, it } from "vitest";
import { parseBusinessOrganizationCreated } from "./orgBusiness";

describe("parseBusinessOrganizationCreated", () => {
    it("acepta la empresa creada", () => {
        expect(
            parseBusinessOrganizationCreated({
                id: 44,
                name: "Centro Norte",
                slug: "centro-norte",
                is_personal: false,
            }),
        ).toEqual({
            id: 44,
            name: "Centro Norte",
            slug: "centro-norte",
            is_personal: false,
        });
    });

    it("rechaza un cuerpo a medias", () => {
        expect(parseBusinessOrganizationCreated({ id: 44, name: "Centro Norte" })).toBeNull();
    });
});
