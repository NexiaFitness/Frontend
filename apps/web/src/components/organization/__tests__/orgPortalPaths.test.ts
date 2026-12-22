/**
 * orgPortalPaths.test.ts — El enlace de una fila de Clientes conserva los filtros de la lista.
 * Contexto: al abrir a alguien desde «Sin entrenar 14 días» y cerrar, la lista volvía entera.
 * @author Frontend Team
 * @since 2026-12-22
 */

import { describe, expect, it } from "vitest";
import { orgClientPanelPath } from "../orgPortalPaths";

describe("orgClientPanelPath", () => {
    it("abre al cliente sin perder los filtros de la lista", () => {
        const filters = new URLSearchParams("vista=sin-entrenar-14d&entrenador=59");
        expect(orgClientPanelPath(59, 514, filters)).toBe(
            "/dashboard/org/centros/59/clients?vista=sin-entrenar-14d&entrenador=59&cliente=514",
        );
        expect(filters.has("cliente")).toBe(false);
    });

    it("cambia de cliente sin repetir el parámetro", () => {
        expect(orgClientPanelPath(null, 7, new URLSearchParams("cliente=514"))).toBe(
            "/dashboard/org/clients?cliente=7",
        );
    });

    it("sin filtros, solo lleva al cliente", () => {
        expect(orgClientPanelPath(null, 7)).toBe("/dashboard/org/clients?cliente=7");
    });
});
