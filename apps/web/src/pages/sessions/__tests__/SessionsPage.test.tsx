/**
 * SessionsPage.test.tsx — «Empezadas» filtra en el servidor y enseña su cifra.
 */

import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { setAuthenticatedUser } from "@/test-utils/mocks";
import { validTrainerUser } from "@/test-utils/fixtures/auth";
import { render, screen } from "@/test-utils/render";
import { server } from "@/test-utils/utils/msw";
import { SessionsPage } from "../SessionsPage";

const TOTALS: Record<string, number> = { all: 6, planned: 3, started: 0, completed: 2, cancelled: 1 };

describe("SessionsPage", () => {
    beforeEach(() => {
        setAuthenticatedUser(validTrainerUser);
        server.use(
            http.get("*/sessions", ({ request }) => {
                const status = new URL(request.url).searchParams.get("status") ?? "all";
                return HttpResponse.json({ items: [], total: TOTALS[status] ?? 0, skip: 0, limit: 20 });
            }),
        );
    });

    it("tiene un filtro Empezadas entre Planificadas y Completadas", async () => {
        render(<SessionsPage />);
        const planned = await screen.findByRole("button", { name: /^Planificadas\s*3$/ });
        const labels = Array.from(planned.parentElement?.children ?? []).map((chip) => chip.textContent);
        expect(labels).toEqual(["Todas6", "Planificadas3", "Empezadas0", "Completadas2", "Canceladas1"]);
    });

    it("sin ninguna empezada lo dice por su nombre", async () => {
        const user = userEvent.setup();
        render(<SessionsPage />);
        await user.click(await screen.findByRole("button", { name: /^Empezadas/ }));
        expect(await screen.findByText("Sin sesiones empezadas")).toBeInTheDocument();
    });
});
