/**
 * OrgHomePage.tsx — Página de inicio del portal de empresa.
 * Contexto: F1-P5b. La página no decide cifras: se las pasa la lectura.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgHomeView } from "@/components/organization/OrgHomeView";
import { useOrgHome } from "@/hooks/organization/useOrgHome";

export default function OrgHomePage() {
    const home = useOrgHome();
    return (
        <OrgHomeView
            orgName={home.orgName}
            home={home.home}
            trainers={home.trainers}
            gymCount={home.gymCount}
            homeStatus={home.homeStatus}
            teamStatus={home.teamStatus}
            homeError={home.homeError}
            teamError={home.teamError}
            onRetryHome={home.retryHome}
            onRetryTeam={home.retryTeam}
        />
    );
}
