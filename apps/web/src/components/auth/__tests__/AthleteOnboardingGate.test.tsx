/**
 * AthleteOnboardingGate — atleta sin ficha de cliente (404 en /clients/profile).
 */

import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { render } from "@/test-utils/render";
import { server } from "@/test-utils/utils/msw";
import {
    clearReduxMocks,
    clearRouterMocks,
    setAuthenticatedUser,
    setMockLocation,
} from "@/test-utils/mocks";
import { validAthleteUser } from "@/test-utils/fixtures/auth";
import { useGetCurrentClientProfileQuery } from "@nexia/shared/api/clientsApi";
import { AthleteOnboardingGate } from "../AthleteOnboardingGate";

function ProfileConsumer() {
    const { isError } = useGetCurrentClientProfileQuery();
    return isError ? <p>Perfil no disponible</p> : <p>Cargando perfil</p>;
}

describe("AthleteOnboardingGate", () => {
    beforeEach(() => {
        clearRouterMocks();
        clearReduxMocks();
    });

    it("con 404 de perfil no entra en bucle y deja ver el error del hijo", async () => {
        let requests = 0;
        server.use(
            http.get("*/clients/profile", () => {
                requests += 1;
                return HttpResponse.json({ detail: "Client not found" }, { status: 404 });
            })
        );
        setAuthenticatedUser(validAthleteUser);
        setMockLocation("/onboarding/athlete");

        render(
            <AthleteOnboardingGate>
                <ProfileConsumer />
            </AthleteOnboardingGate>
        );

        expect(await screen.findByText("Perfil no disponible")).toBeInTheDocument();
        await new Promise((resolve) => setTimeout(resolve, 300));
        await waitFor(() => expect(screen.getByText("Perfil no disponible")).toBeInTheDocument());
        expect(requests).toBeLessThanOrEqual(2);
    });

    it("con error de red en el perfil no manda al alta a un atleta ya dentro", async () => {
        server.use(
            http.get("*/clients/profile", () => {
                return HttpResponse.json({ detail: "unavailable" }, { status: 503 });
            })
        );
        setAuthenticatedUser(validAthleteUser);
        setMockLocation("/dashboard");

        render(
            <AthleteOnboardingGate>
                <p>Panel atleta</p>
            </AthleteOnboardingGate>
        );

        expect(await screen.findByText("Panel atleta")).toBeInTheDocument();
        expect(screen.queryByText("Perfil no disponible")).not.toBeInTheDocument();
    });
});
