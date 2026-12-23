/**
 * useForgetUnlinkedClient.test.tsx — La ficha se olvida al cerrarse, no mientras sigue abierta.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { baseApi } from "@nexia/shared/api/baseApi";
import { useForgetUnlinkedClient } from "../useForgetUnlinkedClient";

function setup() {
    const forgotten: unknown[] = [];
    const store = configureStore({
        reducer: (state: number = 0, action: { type: string; payload?: unknown }) => {
            if (baseApi.util.invalidateTags.match(action)) forgotten.push(action.payload);
            return state;
        },
    });
    const wrapper = ({ children }: { children: React.ReactNode }) => <Provider store={store}>{children}</Provider>;
    return { forgotten, ...renderHook(() => useForgetUnlinkedClient(), { wrapper }) };
}

vi.unmock("react-redux");

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe("useForgetUnlinkedClient", () => {
    it("no pide nada con la ficha abierta y la olvida al cerrarla", async () => {
        const { forgotten, result, unmount } = setup();
        act(() => result.current(7));
        await settle();
        expect(forgotten).toHaveLength(0);
        unmount();
        await waitFor(() => expect(forgotten).toHaveLength(1));
        expect(forgotten[0]).toContainEqual({ type: "Client", id: 7 });
    });

    it("cerrar sin desvincular no olvida nada", async () => {
        const { forgotten, unmount } = setup();
        unmount();
        await settle();
        expect(forgotten).toHaveLength(0);
    });
});
