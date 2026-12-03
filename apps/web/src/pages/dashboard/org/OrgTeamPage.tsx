/**
 * OrgTeamPage.tsx — Página de equipo del portal de empresa.
 * Contexto: F1-P5b. La semana y el alta de un puesto.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgInviteTeamModal } from "@/components/organization/OrgInviteTeamModal";
import { OrgTeamView } from "@/components/organization/OrgTeamView";
import { coachingOfferOnTeam } from "@/components/organization/orgPortalAccess";
import { useOrgCoaching } from "@/hooks/organization/useOrgCoaching";
import { useOrgProfessionalInvite } from "@/hooks/organization/useOrgProfessionalInvite";
import { useOrgTeam } from "@/hooks/organization/useOrgTeam";

export default function OrgTeamPage() {
    const team = useOrgTeam();
    const invite = useOrgProfessionalInvite();
    const coaching = useOrgCoaching();
    const offer = coachingOfferOnTeam({
        orgRole: coaching.orgRole,
        coachesClients: coaching.ready ? coaching.coachesClients : true,
    });
    return (
        <>
        <OrgTeamView
            trainers={team.trainers}
            totalTrainers={team.totalTrainers}
            filteredCount={team.filteredCount}
            query={team.query}
            sort={team.sort}
            page={team.page}
            totalPages={team.totalPages}
            status={team.status}
            error={team.error}
            onQueryChange={team.setQuery}
            onSortChange={(columnId, direction) => team.setSort({ columnId, direction })}
            onPageChange={team.setPage}
            onClear={team.clear}
            onRetry={team.onRetry}
            onInvite={invite.openInvite}
            pending={invite.pending}
            coachingOffer={offer}
            coachingBusy={coaching.busy}
            coachingError={coaching.error}
            onStartCoaching={coaching.start}
        />
        <OrgInviteTeamModal
            open={invite.open}
            sending={invite.sending}
            error={invite.error}
            link={invite.link}
            roles={invite.roles}
            gyms={invite.gyms}
            onClose={invite.close}
            onSubmit={(values) => void invite.submit(values)}
        />
        </>
    );
}
