/**
 * OrgHomePage.tsx — Página de inicio del portal de empresa.
 * Contexto: F1-P5b. La página no decide cifras: se las pasa la lectura.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useSelector } from "react-redux";
import { selectUser } from "@nexia/shared";
import { OrgHomeView } from "@/components/organization/OrgHomeView";
import { coachingOfferOnHome } from "@/components/organization/orgPortalAccess";
import { useOrgCoaching } from "@/hooks/organization/useOrgCoaching";
import { useOrgHome } from "@/hooks/organization/useOrgHome";
import { useOrgWindow } from "@/hooks/organization/useOrgWindow";
import { useOrgCenterRoute } from "@/hooks/organization/useOrgCenterRoute";
import { orgPortalPathForSection } from "@/components/organization/orgPortalPaths";

export default function OrgHomePage() {
    const home = useOrgHome();
    const window = useOrgWindow();
    const { gymId } = useOrgCenterRoute();
    const viewerUserId = useSelector(selectUser)?.id ?? null;
    const coaching = useOrgCoaching();
    const offer = coachingOfferOnHome({
        orgRole: coaching.orgRole,
        coachesClients: coaching.ready ? coaching.coachesClients : true,
        offerDismissed: coaching.offerDismissed,
        activeClients: home.homeStatus === "ready" ? (home.home?.active_clients ?? null) : null,
    });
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
            coachingOffer={offer}
            coachingBusy={coaching.busy}
            coachingError={coaching.error}
            onStartCoaching={coaching.start}
            onDismissCoaching={coaching.dismiss}
            showHomeCenters={home.showHomeCenters}
            centerRows={home.centerRows}
            centersStatus={home.centersStatus}
            centersError={home.centersError}
            onRetryCenters={home.retryCenters}
            viewerUserId={viewerUserId}
            windowRow={window.status === "ready" ? window.row : undefined}
            windowStatus={window.status}
            statisticsPath={orgPortalPathForSection("statistics", gymId)}
        />
    );
}
