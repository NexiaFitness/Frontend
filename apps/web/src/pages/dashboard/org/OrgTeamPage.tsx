/**
 * OrgTeamPage.tsx — Página de equipo del portal de empresa.
 * Contexto: F1-P5b. La semana y el alta de un puesto.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgAccessModal } from "@/components/organization/OrgAccessModal";
import { OrgInviteTeamModal } from "@/components/organization/OrgInviteTeamModal";
import { OrgRemoveMemberModal } from "@/components/organization/OrgRemoveMemberModal";
import { OrgStopCoachingModal } from "@/components/organization/OrgStopCoachingModal";
import { OrgTeamView } from "@/components/organization/OrgTeamView";
import { coachingOfferOnTeam, coachingStopOnTeam } from "@/components/organization/orgPortalAccess";
import { useOrgCoaching } from "@/hooks/organization/useOrgCoaching";
import { useOrgMemberAccess } from "@/hooks/organization/useOrgMemberAccess";
import { useOrgProfessionalInvite } from "@/hooks/organization/useOrgProfessionalInvite";
import { useOrgRemoveMember } from "@/hooks/organization/useOrgRemoveMember";
import { useOrgStopCoaching } from "@/hooks/organization/useOrgStopCoaching";
import { useOrgTeam } from "@/hooks/organization/useOrgTeam";

export default function OrgTeamPage() {
    const team = useOrgTeam();
    const invite = useOrgProfessionalInvite();
    const access = useOrgMemberAccess();
    const removal = useOrgRemoveMember();
    const coaching = useOrgCoaching();
    const stopCoaching = useOrgStopCoaching();
    const offer = coachingOfferOnTeam({
        orgRole: coaching.orgRole,
        coachesClients: coaching.ready ? coaching.coachesClients : true,
    });
    const stop = coachingStopOnTeam({
        orgRole: coaching.orgRole,
        coachesClients: coaching.ready ? coaching.coachesClients : false,
    });
    return (
        <>
        <OrgTeamView
            trainers={team.trainers}
            totalTrainers={team.totalTrainers}
            trainerFigure={team.trainerFigure}
            gyms={team.gyms}
            showCenterFilter={team.showCenterFilter}
            roleOptions={team.roleOptions}
            role={team.role}
            centerId={team.centerId}
            filteredCount={team.filteredCount}
            query={team.query}
            sort={team.sort}
            page={team.page}
            totalPages={team.totalPages}
            status={team.status}
            error={team.error}
            onQueryChange={team.setQuery}
            onRoleChange={team.setRole}
            onCenterChange={team.setCenterId}
            onSortChange={(columnId, direction) => team.setSort({ columnId, direction })}
            onPageChange={team.setPage}
            onClear={team.clear}
            onRetry={team.onRetry}
            onInvite={invite.openInvite}
            pending={invite.pending}
            invitationBusyId={invite.invitationBusyId}
            invitationError={invite.invitationError}
            invitationLink={invite.invitationLink}
            onResendInvitation={(invitationId) => {
                void invite.resend(invitationId);
            }}
            onCancelInvitation={(invitationId) => {
                void invite.cancelInvitation(invitationId);
            }}
            coachingOffer={offer}
            coachingBusy={coaching.busy}
            coachingError={coaching.error}
            onStartCoaching={coaching.start}
            coachingStop={stop}
            onStopCoaching={stopCoaching.openStop}
            canEditAccess={access.canEdit}
            onEditAccess={access.openEdit}
            canRemove={removal.canRemove}
            canRemoveRow={removal.canRemoveRow}
            onRemove={removal.openRemove}
        />
        <OrgAccessModal
            key={access.person?.user_id ?? "closed"}
            open={access.open}
            personName={
                access.person == null
                    ? ""
                    : `${access.person.nombre} ${access.person.apellidos}`.trim()
            }
            initialRole={access.person?.role ?? "trainer"}
            initialAllGyms={access.person?.access_all_gyms ?? false}
            initialGymIds={access.person?.gym_ids ?? []}
            sending={access.sending}
            error={access.error}
            roles={access.roles}
            gyms={access.gyms}
            onClose={access.close}
            onSubmit={(values) => {
                void access.submit(values);
            }}
        />
        <OrgRemoveMemberModal
            open={removal.open}
            personName={removal.personName}
            clientCount={removal.clientCount}
            gymNames={removal.gymNames}
            options={removal.options}
            unavailable={removal.unavailable}
            loading={removal.loading}
            sending={removal.sending}
            error={removal.error}
            onClose={removal.close}
            onSubmit={(picked) => {
                void removal.submit(picked);
            }}
        />
        <OrgStopCoachingModal
            open={stopCoaching.open}
            clientCount={stopCoaching.clientCount}
            options={stopCoaching.options}
            unavailable={stopCoaching.unavailable}
            loading={stopCoaching.loading}
            sending={stopCoaching.sending}
            error={stopCoaching.error}
            onClose={stopCoaching.close}
            onSubmit={(picked) => {
                void stopCoaching.submit(picked);
            }}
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
