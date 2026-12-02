/**
 * OrgTeamPage.tsx — Página de equipo del portal de empresa.
 * Contexto: F1-P5b. Actividad por entrenador, sin invitación.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgTeamView } from "@/components/organization/OrgTeamView";
import { useOrgTeam } from "@/hooks/organization/useOrgTeam";

export default function OrgTeamPage() {
    const team = useOrgTeam();
    return (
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
        />
    );
}
