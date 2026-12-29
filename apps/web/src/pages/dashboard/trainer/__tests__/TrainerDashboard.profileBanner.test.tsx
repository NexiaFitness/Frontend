/**
 * TrainerDashboard.profileBanner.test.tsx — El aviso de perfil no sale mientras el perfil se carga.
 */

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TrainerDashboard } from "../TrainerDashboard";

const profile = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

vi.mock("react-redux", async (original) => ({
    ...(await original<typeof import("react-redux")>()),
    useDispatch: () => vi.fn(),
    useSelector: () => ({ user: { nombre: "Ana", role: "trainer" }, isAuthenticated: true }),
}));

vi.mock("@nexia/shared", async (original) => ({
    ...(await original<typeof import("@nexia/shared")>()),
    useCompleteProfileModal: () => profile.current,
    useClientStats: () => ({ getTotalClients: () => 0, isLoading: true }),
    useClientImprovement: () => ({ isLoading: true, trend: "" }),
    useClientSatisfaction: () => ({ isLoading: true, trend: "" }),
    usePlanAdherence: () => ({ isLoading: true, trend: "", value: 0, status: "insufficient" }),
}));

vi.mock("@/components/dashboard/shared", () => ({
    CompleteProfileBanner: ({ isProfileComplete }: { isProfileComplete: boolean }) =>
        isProfileComplete ? null : <p>Completa tu perfil</p>,
    EmailVerificationBanner: () => null,
    GreetingHeader: () => null,
}));

vi.mock("@/components/dashboard/modals", () => ({ CompleteProfileModal: () => null }));

vi.mock("@/components/dashboard/trainer/widgets", () => ({
    KPICard: () => null,
    PriorityAlertsWidget: () => null,
    TodaySessionsWidget: () => null,
    ClientListWidget: () => null,
    BillingWidget: () => null,
    RecentActivityWidget: () => null,
}));

describe("TrainerDashboard — aviso de perfil", () => {
    beforeEach(() => {
        profile.current = {};
    });

    it("no pide completar el perfil mientras se está cargando", () => {
        profile.current = { isLoading: true, isProfileComplete: false, shouldBlock: false };
        render(<TrainerDashboard />);
        expect(screen.queryByText("Completa tu perfil")).not.toBeInTheDocument();
    });

    it("lo pide cuando ya se sabe que está incompleto", () => {
        profile.current = { isLoading: false, isProfileComplete: false, shouldBlock: true };
        render(<TrainerDashboard />);
        expect(screen.getByText("Completa tu perfil")).toBeInTheDocument();
    });
});
