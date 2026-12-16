/**
 * AthleteOnboardingPage — Salir (spec atleta invitación §5.7, spec 18 §19 C1).
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AthleteOnboardingPage } from "../AthleteOnboardingPage";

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

vi.mock("@nexia/shared", () => ({
    useAthleteOnboarding: () => ({
        isProfileLoading: false,
        isProfileError: false,
        formData: {},
        errors: {},
        serverError: null,
        currentStep: 0,
        totalSteps: 4,
        updateField: vi.fn(),
        goNext: vi.fn(),
        goBack: vi.fn(),
        submitOnboarding: vi.fn(),
        isSubmitting: false,
        isLastStep: false,
    }),
}));

vi.mock("@/components/ui/buttons", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@/components/ui/buttons")>();
    return {
        ...actual,
        LogoutButton: ({ children }: { children?: React.ReactNode }) => (
            <button type="button">{children}</button>
        ),
    };
});

describe("AthleteOnboardingPage", () => {
    it("muestra Salir en la línea del paso", () => {
        render(<AthleteOnboardingPage />);
        expect(screen.getByRole("button", { name: "Salir" })).toBeInTheDocument();
        expect(screen.getByText(/Paso 1 de 4/)).toBeInTheDocument();
    });
});