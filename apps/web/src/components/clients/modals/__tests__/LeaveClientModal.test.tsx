/**
 * LeaveClientModal.test.tsx — La baja no se confirma sin motivo.
 * «Prefiere no decirlo» cuenta como motivo y llega tal cual a onConfirm.
 */

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { LeaveClientModal } from "../LeaveClientModal";

function open(onConfirm = vi.fn()) {
    render(
        <LeaveClientModal
            isOpen
            name="Ana García"
            personal={false}
            isLoading={false}
            error={null}
            onClose={vi.fn()}
            onConfirm={onConfirm}
        />,
    );
    return onConfirm;
}

describe("LeaveClientModal", () => {
    it("no deja confirmar hasta elegir motivo", () => {
        const onConfirm = open();
        const confirm = screen.getByRole("button", { name: "Dar de baja" });
        expect(confirm).toBeDisabled();
        fireEvent.click(confirm);
        expect(onConfirm).not.toHaveBeenCalled();
    });

    it("Prefiere no decirlo es un motivo y confirma", () => {
        const onConfirm = open();
        fireEvent.change(screen.getByLabelText(/Motivo/), { target: { value: "prefer_not" } });
        const confirm = screen.getByRole("button", { name: "Dar de baja" });
        expect(confirm).toBeEnabled();
        fireEvent.click(confirm);
        expect(onConfirm).toHaveBeenCalledWith("prefer_not", "");
    });
});
