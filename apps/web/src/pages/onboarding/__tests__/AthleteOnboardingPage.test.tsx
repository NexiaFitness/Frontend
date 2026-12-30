/**
 * AthleteOnboardingPage — Salir y estado de error de ficha.
 * Contexto: DESIGN_PREMIUM.md §5.2; spec atleta invitación §5.7.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AthleteOnboardingPage } from "../AthleteOnboardingPage";

const hookState = vi.hoisted(() => ({
    current: {
        isProfileLoading: false,
        isProfileFetching: false,
        isProfileError: false,
        profileError: undefined as unknown,
        refetchProfile: vi.fn(),
        formData: {},
        errors: {},
        serverError: null as string | null,
        currentStep: 0,
        totalSteps: 4,
        updateField: vi.fn(),
        goNext: vi.fn(),
        goBack: vi.fn(),
        submitOnboarding: vi.fn(),
        isSubmitting: false,
        isLastStep: false,
    },
}));

vi.mock("react-router-dom", () => ({
    useNavigate: () => vi.fn(),
}));

vi.mock("@/components/athlete/onboarding/AthleteOnboardingIdentityStep", () => ({
    AthleteOnboardingIdentityStep: () => <div>identity</div>,
}));
vi.mock("@/components/athlete/onboarding/AthleteOnboardingHealthStep", () => ({
    AthleteOnboardingHealthStep: () => <div>health</div>,
}));
vi.mock("@/components/clients/shared/TrainingGoals", () => ({
    TrainingGoals: () => <div>goals</div>,
}));
vi.mock("@/components/clients/shared/Experience", () => ({
    Experience: () => <div>experience</div>,
}));
vi.mock("@/components/athlete/AthletePageLoading", () => ({
    AthletePageLoading: () => <div>Cargando alta</div>,
}));

vi.mock("@nexia/shared", () => ({
    useAthleteOnboarding: () => hookState.current,
}));

vi.mock("@/components/ui/buttons/LogoutButton", () => ({
    LogoutButton: ({ children }: { children?: React.ReactNode }) => (
        <button type="button">{children}</button>
    ),
}));

function resetHookState() {
    hookState.current = {
        ...hookState.current,
        isProfileLoading: false,
        isProfileFetching: false,
        isProfileError: false,
        profileError: undefined,
        refetchProfile: vi.fn(),
        currentStep: 0,
        isLastStep: false,
    };
}

describe("AthleteOnboardingPage", () => {
    beforeEach(() => {
        resetHookState();
    });

    it("muestra Salir en la línea del paso", () => {
        render(<AthleteOnboardingPage />);
        expect(screen.getByRole("button", { name: "Salir" })).toBeInTheDocument();
        expect(screen.getByText(/Paso 1 de 4/)).toBeInTheDocument();
    });

    it("envuelve el paso en la card premium de formulario", () => {
        render(<AthleteOnboardingPage />);
        const card = screen.getByText("identity").parentElement?.parentElement;
        expect(card?.className).toContain("bg-black");
        expect(card?.className).toContain("border-primary/30");
    });

    it("si falta la ficha muestra la tarjeta de estado, no un Alert suelto", () => {
        hookState.current.isProfileError = true;
        hookState.current.profileError = { status: 404, data: { detail: "Client not found" } };

        render(<AthleteOnboardingPage />);

        expect(screen.getByRole("heading", { name: "No encontramos tu ficha" })).toBeInTheDocument();
        expect(
            screen.getByText(/todavía no hay un perfil de atleta/i),
        ).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Salir" })).toBeInTheDocument();
        expect(screen.queryByText(/No se pudo cargar tu perfil/i)).not.toBeInTheDocument();
        expect(screen.queryByText("Alta de atleta")).not.toBeInTheDocument();
    });

    it("si falla la carga ofrece Reintentar y vuelve a pedir el perfil", async () => {
        const user = userEvent.setup();
        hookState.current.isProfileError = true;
        hookState.current.profileError = { status: 503, data: { detail: "unavailable" } };

        render(<AthleteOnboardingPage />);

        expect(screen.getByRole("heading", { name: "No pudimos cargar tu perfil" })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Reintentar" }));
        expect(hookState.current.refetchProfile).toHaveBeenCalledTimes(1);
    });
});
