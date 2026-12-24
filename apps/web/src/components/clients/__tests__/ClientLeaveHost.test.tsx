/**
 * ClientLeaveHost.test.tsx — El aviso de deshacer dura ocho segundos: tiene que quedar a la vista.
 * @author Frontend Team
 * @since 9.2.0
 */

import { type ComponentProps } from "react";
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { ClientLeaveHost } from "../ClientLeaveHost";

const scrolled = vi.hoisted(() => vi.fn());
vi.mock("@/lib/dashboardScroll", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/dashboardScroll")>()),
    scrollDashboardMainToElement: scrolled,
}));

type Notice = ComponentProps<typeof ClientLeaveHost>["notice"];

const NOTICE: Notice = {
    target: null,
    ahead: { items: [], reading: false, failed: false, retry: vi.fn() },
    open: vi.fn(),
    close: vi.fn(),
    confirm: vi.fn(),
    leaving: false,
    error: null,
    undo: null,
    undoNow: vi.fn(),
    undoError: null,
    dismissUndo: vi.fn(),
    undoing: false,
};
const UNDO = { clientId: 7, eventId: 31 };

describe("ClientLeaveHost", () => {
    beforeEach(() => scrolled.mockClear());

    it("al dar de baja lleva la vista al aviso, y solo una vez", () => {
        const view = render(<ClientLeaveHost notice={NOTICE} />);
        expect(scrolled).not.toHaveBeenCalled();
        view.rerender(<ClientLeaveHost notice={{ ...NOTICE, undo: UNDO }} />);
        expect(scrolled).toHaveBeenCalledTimes(1);
        expect(scrolled.mock.calls[0][0]).toContainElement(screen.getByRole("button", { name: "Deshacer" }));
        view.rerender(<ClientLeaveHost notice={{ ...NOTICE, undo: UNDO, undoing: true }} />);
        expect(scrolled).toHaveBeenCalledTimes(1);
    });
});
