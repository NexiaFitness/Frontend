/**
 * clientFileNavigation.test.ts — Origen al entrar; replace dentro de la ficha.
 */

import { describe, expect, it, vi } from "vitest";
import type { Location, NavigateFunction } from "react-router-dom";
import {
    isTrainerClientFilePath,
    navigateClientFileHref,
    openClientFile,
} from "../clientFileNavigation";

function loc(pathname: string, search = ""): Location {
    return {
        pathname,
        search,
        hash: "",
        state: { from: "/dashboard" },
        key: "k",
    };
}

describe("isTrainerClientFilePath", () => {
    it("reconoce ficha y edición", () => {
        expect(isTrainerClientFilePath("/dashboard/clients/391")).toBe(true);
        expect(isTrainerClientFilePath("/dashboard/clients/391/edit")).toBe(true);
        expect(isTrainerClientFilePath("/dashboard/clients")).toBe(false);
    });
});

describe("openClientFile", () => {
    it("pasa el origen", () => {
        const navigate = vi.fn() as unknown as NavigateFunction;
        openClientFile(navigate, loc("/dashboard"), "/dashboard/clients/391");
        expect(navigate).toHaveBeenCalledWith("/dashboard/clients/391", {
            state: { from: "/dashboard" },
        });
    });
});

describe("navigateClientFileHref", () => {
    it("dentro de la ficha reemplaza y conserva state", () => {
        const navigate = vi.fn() as unknown as NavigateFunction;
        const location = loc("/dashboard/clients/391");
        navigateClientFileHref(
            navigate,
            location,
            "/dashboard/clients/391?tab=sessions",
        );
        expect(navigate).toHaveBeenCalledWith("/dashboard/clients/391?tab=sessions", {
            replace: true,
            state: location.state,
        });
    });

    it("al salir de la ficha pasa el origen", () => {
        const navigate = vi.fn() as unknown as NavigateFunction;
        navigateClientFileHref(
            navigate,
            loc("/dashboard/clients/391", "?tab=overview"),
            "/dashboard/session-programming/sessions/1",
        );
        expect(navigate).toHaveBeenCalledWith(
            "/dashboard/session-programming/sessions/1",
            { state: { from: "/dashboard/clients/391?tab=overview" } },
        );
    });
});
