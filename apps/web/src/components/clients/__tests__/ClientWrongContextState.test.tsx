import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { ClientWrongContextState } from "../ClientWrongContextState";

vi.mock("@nexia/shared/api/clientsApi", () => ({
    useGetClientOpenContextsQuery: () => ({
        data: [
            {
                org_id: 39,
                name: "Demo Empresa",
                is_personal: false,
                org_role: "trainer",
            },
        ],
        isLoading: false,
        isError: false,
    }),
}));

vi.mock("@/hooks/organization/useOrgContextSwitch", () => ({
    useOrgContextSwitch: () => ({
        organizations: [
            {
                id: 39,
                name: "Demo Empresa",
                is_personal: false,
                org_role: "trainer",
            },
        ],
        enter: vi.fn(),
        switching: false,
    }),
}));

describe("ClientWrongContextState", () => {
    it("offers switching context when open-contexts returns options", () => {
        render(<ClientWrongContextState clientId={395} />);
        expect(screen.getByTestId("client-wrong-context-state")).toBeInTheDocument();
        expect(screen.getByText(/este cliente está en otro espacio/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /abrir en este espacio/i })).toBeInTheDocument();
    });
});